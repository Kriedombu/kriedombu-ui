// 샘플 화면 · 템플릿 테스트가 함께 쓰는 도구 — 테스트 파일은 { slug, path, tests }를 내보낸다(check-parts가 path로 연다)
//  - 데모 데이터는 정적 값이다(HTTP 목 API는 뺐다 — 결정 97). 고치는 명령은 브라우저 탭의 사본에서만 돌아 테스트끼리 섞이지 않는다
//  - 사용자는 쿠키 kui-user(검토 바가 쓰는 것과 같다 — 검토 모드에서만 읽는다)
//  - 상태 행렬: ?state=마다 너비 320 · 360 · 768 · 1280 가로 넘침 0 · 한 줄 꺾임 · 세로 가운데 1px(C-027) + 네 테마(웹 · 어드민 × 라이트 · 다크) axe 0
//  - 주소 대조(실행): 화면의 안쪽 링크가 모두 열린다(400 미만)
//  - 같은 목적지 표(C-027): 같은 주소로 가는 링크 · 버튼을 모양별로 모은다(링크마다 이름이 있는지 — 표를 쓰던 scripts/same-destination.mjs는 D1 ②로 뺐다)
import { axe } from "../axe.mjs"
import { WAIT_MS, hydratedEl, setLook } from "../lib.mjs"

export const WIDTHS = [320, 360, 768, 1280]
export const STATES = [
  "empty",
  "loading",
  "error",
  "reject",
  "success",
  "warn",
  "guest",
  "forbidden",
  "many",
  "long",
]
export const THEMES = [
  ["web", "light"],
  ["web", "dark"],
  ["admin", "light"],
  ["admin", "dark"],
]

/** 사용자를 정한다 — user가 없으면 그 화면의 기본 사용자(검토 모드), "guest"면 손님 */
export async function begin(t, { user } = {}) {
  if (user)
    await t.page
      .context()
      .addCookies([{ name: "kui-user", value: user, url: t.base }])
}
/** 칸을 열고 화면을 연다 */
export async function start(t, query = {}, opts = {}) {
  await begin(t, opts)
  await t.open(query)
}

export const setTheme = async (page, theme, mode) => {
  await page.evaluate((m) => {
    const html = document.documentElement
    html.classList.remove(m === "dark" ? "light" : "dark")
    html.classList.add(m)
    html.style.colorScheme = m
  }, mode)
  // 테마 이름 · 라이트/다크 속성은 setLook — 바꾼 뒤 크기가 멈출 때까지(check:test-waits ㉙)
  await setLook(page, { kuiTheme: theme }, { on: "all" })
  await setLook(page, { theme: mode })
}

/** 지금 너비의 넘침 · 한 줄 꺾임 · 세로 가운데(C-027) — 넘친 것의 이름까지 */
export const layoutFaults = (page) =>
  page.evaluate(() => {
    const doc = document.documentElement
    const over = doc.scrollWidth - doc.clientWidth
    let who = ""
    if (over > 0)
      for (const el of document.querySelectorAll("body *"))
        if (
          el.getBoundingClientRect().right > doc.clientWidth + 0.5 &&
          !el.closest("[data-scroll-x]")
        ) {
          who = `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").slice(0, 40)} ${el.closest("[data-slot]")?.dataset.slot ?? ""}`
          break
        }
    const two = [...document.querySelectorAll("[data-one-line]")].filter(
      (el) => {
        const lh = parseFloat(getComputedStyle(el).lineHeight)
        const r = document.createRange()
        r.selectNodeContents(el)
        return r.getBoundingClientRect().height > lh * 1.6
      }
    ).length
    const row = [...document.querySelectorAll("[data-align-row]")].filter(
      (el) => {
        const c = [...el.children]
          .filter((x) => x.getBoundingClientRect().height)
          .map((x) => {
            const b = x.getBoundingClientRect()
            return b.top + b.height / 2
          })
        return c.length > 1 && Math.max(...c) - Math.min(...c) > 1
      }
    ).length
    return { over, who, two, row }
  })

/** 상태 하나 — 그 상태로 열고 너비 넷 · 테마 넷 */
export async function stateCheck(t, state, { query = {}, ready } = {}) {
  await begin(t)
  await t.open({ ...query, state })
  if (ready) await ready(t, state)
  const bad = []
  for (const w of WIDTHS) {
    // 크기가 멈출 때까지는 t.page.setViewportSize가 기다린다(guardPage · resizeSettled)
    await t.page.setViewportSize({ width: w, height: 900 })
    const m = await layoutFaults(t.page)
    if (m.over > 0) bad.push(`${w}px 가로 넘침 ${m.over} ${m.who}`)
    if (m.two) bad.push(`${w}px 두 줄로 꺾인 한 줄 ${m.two}`)
    if (m.row) bad.push(`${w}px 세로 가운데 1px 넘음 ${m.row}`)
  }
  await t.page.setViewportSize({ width: 1280, height: 900 })
  // 들어오는 모션(토스트 · 알림 — 1초 안의 것)이 끝난 뒤에 색을 측정한다. 토스트 남은 시간 진행 바 같은 긴 것은 기다리지 않는다
  const settle = () =>
    t.page.evaluate(() =>
      Promise.race([
        Promise.all(
          document
            .getAnimations()
            .filter((a) => {
              const tm = a.effect?.getTiming()
              // 스피너처럼 끝없는 것은 기다리지 않는다
              return (
                Number(tm?.duration ?? 0) < 1000 && tm?.iterations !== Infinity
              )
            })
            .map((a) => a.finished.catch(() => {}))
        ),
        new Promise((r) => setTimeout(r, 2000)),
      ])
    )
  await settle()
  // 상태의 토스트(성공 · 경고)는 64의 테스트가 검사한다 — 나가는 모션이 색 측정과 겹치지 않게 닫힌 뒤에
  await t.page
    .waitForFunction(
      () => !document.querySelector('[data-slot="toast"]'),
      null,
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  await settle()
  for (const [theme, mode] of THEMES) {
    await setTheme(t.page, theme, mode)
    await t.wait(120)
    await settle()
    const v = await axe(t.page)
    if (v) bad.push(`axe ${theme}-${mode} — ${v.slice(0, 300)}`)
  }
  t.ok(!bad.length, `${state}: ${bad.join(" / ")}`)
}

/** 상태 행렬을 테스트 목록으로 — 상태마다 하나 */
export function stateTests(states = STATES, opts = {}) {
  return Object.fromEntries(
    states.map((s) => [
      `상태 ${s} — 너비 320 · 360 · 768 · 1280 넘침 0 · C-027 · 네 테마 axe 0`,
      (t) => stateCheck(t, s, opts),
    ])
  )
}

/** 주소 대조(실행) — 화면의 안쪽 링크가 열림 */
export async function addressCheck(t, query = {}, { needLinks = true } = {}) {
  await begin(t)
  await t.open(query)
  await t.wait(300)
  const hrefs = await t.page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll("[data-demo] a[href]")]
        .map((a) => a.getAttribute("href"))
        .filter((h) => h.startsWith("/") && !h.startsWith("//"))
    ),
  ])
  const bad = []
  for (const h of hrefs) {
    const r = await t.page.context().request.get(t.base + h.split("#")[0])
    if (r.status() >= 400) bad.push(`링크 ${h} → ${r.status()}`)
  }
  if (needLinks) t.ok(hrefs.length > 0, "안쪽 링크가 없다")
  t.ok(!bad.length, bad.join(" / "))
  return { hrefs }
}

/** 같은 목적지 표(C-027) — 주소마다 [모양, 이름] */
export const destinations = (page) =>
  page.evaluate(() => {
    const map = {}
    for (const a of document.querySelectorAll("[data-demo] a[href]")) {
      const href = a.getAttribute("href")
      // 보이지 않는 보조 링크(39의 정렬 주소 — hidden)는 사람이 보는 목적지가 아니다
      if (!href.startsWith("/") || a.closest("[hidden]")) continue
      const shape =
        a.closest("[data-slot]")?.getAttribute("data-slot") ??
        a.tagName.toLowerCase()
      const name = (a.getAttribute("aria-label") ?? a.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim()
      ;(map[href.split("#")[0]] ??= []).push([shape, name])
    }
    return map
  })

export async function destinationCheck(
  t,
  query = {},
  { needLinks = true } = {}
) {
  await begin(t)
  await t.open(query)
  const map = await destinations(t.page)
  const keys = Object.keys(map)
  if (needLinks) t.ok(keys.length > 0, "목적지가 없다")
  const nameless = keys.flatMap((k) =>
    map[k].filter(([, n]) => !n).map(([s]) => `${k} (${s})`)
  )
  t.ok(!nameless.length, `이름 없는 링크 ${nameless.join(" · ")}`)
}

/** 하이드레이션 후 그 요소가 React 것일 때까지(tests/lib.mjs hydratedEl) */
export const hydrated = (t, sel) => hydratedEl(t.page, sel)

/** 조건이 될 때까지(시각에 매인 것은 지켜본다) */
export const until = (t, fn, arg, timeout = WAIT_MS) =>
  t.page.waitForFunction(fn, arg, { timeout })

/**
 * 검토 바를 제거하고 --kui-top-h가 0이 될 때까지 — 바는 화면이 아니라 검토 도구라 화면 높이 테스트(폰 세로 스크롤 0)에서 뺀다.
 * 검토 바는 샘플 화면 링크가 늘면 좁은 너비에서 줄이 늘어 높아진다(화면 하나를 더하자 320에서 264 → 300 — 4A 긴 제목 세로 스크롤 5 · 결정 198 E3).
 * 이전 버전 topBarWritten(바 높이가 적힐 때까지)은 바를 둔 채 측정해 샘플 화면 수에 매였다
 */
export async function withoutReviewBar(t) {
  await t.page.addStyleTag({
    content: "[data-review-top]{display:none!important}",
  })
  await until(
    t,
    () =>
      (parseFloat(
        document.documentElement.style.getPropertyValue("--kui-top-h")
      ) || 0) === 0
  )
}

/** 요소(sel)의 너비가 target이 되도록 화면 너비를 맞춘다 — 사이드바 · 여백을 빼고 측정한 부모 너비(컨테이너 쿼리 기준) */
export async function atParent(t, sel, target, height = 900) {
  const widthAt = async (vw) => {
    await t.page.setViewportSize({ width: vw, height })
    await t.wait(60)
    return t.page
      .locator(sel)
      .first()
      .evaluate((el) => el.getBoundingClientRect().width)
  }
  // 화면 너비에 따라 늘기만 하므로 두 가지로 찾는다
  let lo = 320
  let hi = 2400
  for (let i = 0; i < 14 && lo <= hi; i++) {
    const mid = Math.floor((lo + hi) / 2)
    const w = await widthAt(mid)
    if (Math.abs(w - target) < 0.5) return mid
    if (w < target) lo = mid + 1
    else hi = mid - 1
  }
  throw new Error(`${sel}의 너비를 ${target}로 맞추지 못했다`)
}

/** 뒤로 가기 기록 수 */
export const historyLength = (t) => t.page.evaluate(() => history.length)

/** 겹치지 않는 필드의 열 수 — 같은 top을 가진 것의 수 */
export const columnsOf = (t, sel) =>
  t.page.locator(sel).evaluateAll((els) => {
    const tops = els.map((e) => Math.round(e.getBoundingClientRect().top))
    return tops.filter((v) => v === tops[0]).length
  })

/** 라벨이 label인 필드의 너비와 그 필드가 놓인 영역(부모 안쪽 너비) · 필드 너비 속성 · 틈 --k — 필드 너비 1/1 · 1/2 · 1/4(20 0-1 · W2 판정 5-1) 테스트 */
export const fieldWidth = (t, scope, label) =>
  t.page
    .locator(scope)
    .first()
    .evaluate((root, name) => {
      const l = [...root.querySelectorAll(".kui-field-label")].find(
        (x) =>
          x.textContent.trim().startsWith(name) && x.getClientRects().length
      )
      const f = l?.closest(".kui-field, .kui-select")
      if (!f) return null
      const p = f.parentElement
      const ps = getComputedStyle(p)
      const b = f.getBoundingClientRect()
      return {
        w: b.width,
        top: b.top,
        left: b.left,
        right: b.right,
        slot:
          p.clientWidth -
          parseFloat(ps.paddingLeft) -
          parseFloat(ps.paddingRight),
        width: f.getAttribute("data-width") ?? "full",
        k: parseFloat(getComputedStyle(f).getPropertyValue("--kui-k")),
        tag: f.querySelector("textarea, input:not([type=hidden])")?.tagName,
        // 한 줄 필드의 값이 필드 안에 다 보이는지(넘치면 글이 필드 안에서 밀림) — 필드 너비를 고른 이유가 값 길이라서
        over: (() => {
          const i = f.querySelector("input:not([type=hidden])")
          return i ? i.scrollWidth - i.clientWidth : 0
        })(),
      }
    }, label)

/** 필드 너비가 부모(영역) 안쪽 너비의 1/1 · 1/2 · 1/4인지 — 틈 --k를 넣고 계산 · 영역이 400 아래면 1/1(20 0-1 · W2 판정 5-1) */
export function checkWidth(t, f, want, at) {
  t.ok(f, `${at} 필드가 있음`)
  t.eq(f.width, want, `${at} 필드 너비 속성`)
  const w =
    f.slot < 400
      ? f.slot
      : want === "half"
        ? (f.slot - f.k) / 2
        : want === "quarter"
          ? (f.slot - 3 * f.k) / 4
          : f.slot
  t.near(f.w, w, 0.5, `${at} 너비(슬롯 ${f.slot} · ${want})`)
  t.ok(f.over <= 0, `${at} 값이 필드 안(넘침 ${f.over})`)
}
