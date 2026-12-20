// 컴포넌트 동작 판정 표(docs/판정-표.json)를 읽어 도는 테스트 — 첫 일 3절 8 「요청(동작) → 기대 · 사본 · 묶음 두 곳에서 같은 결과」
// 행 하나 = 컴포넌트 × 종류(가장자리 · 동시 요청 · 시간 · 기준 주소) × 요청 → 기대. 「해당 없음」 · 「결정 97로 뺌」 · 「W4a」 행은 테스트 없이 자리만
// 테스트 셀(줄.테스트)의 형식 — 사람이 읽는 「요청」 · 「기대」를 기계가 하는 말로 옮긴 것:
//   쪽: 컴포넌트 페이지 slug(없으면 줄.컴포넌트.쪽) · 열기: 주소 질의({ density, theme, … }) · 너비 · 높이: 화면 크기 · 모션: "reduce" · 언어: 브라우저 로캘(기본 ko-KR)
//   시각: ISO — 열기 전에 브라우저 시계를 그 시각으로 심고 연 뒤 멈춘다(page.clock — 멈춰열기면 열기 전에 멈춤) · 고정시각: ISO — Date만 그 시각(setFixedTime)
//   준비: [이름] — 열기 전에 심는 것(PREPARE — 클립보드 · 인쇄 창 · 막힌 저장소) · 엔진: [그 엔진만] · 오류거름: 그 행에서 거르는 알려진 브라우저 경고(정규식)
//   요청셈: true — 서버에서 화면을 받은 수(RSC)를 센다(보기 「요청」 · 하기 「요청0」)
//   하기: [{ 누름 | 고름 | 두번 | 한번에두번 | 연타(번) | 채움(값) | 침(글) | 키(곳) | 포커스 | 올림 | 내림(px | "끝") | 창값({}) | 멈춤(ISO) | 시계(ms) | 시각(ISO) | 막대쥠 | 막대(ms) | 너비 | 뒤로 | 앞으로 | 요청0 | 기다림 | 사라짐 | 쉼(ms) | 봄(보기 하나) }]
//   막대쥠: 토스트 남은 시간 바를 쥔다(t.holdToasts — 수명은 Web Animation이라 page.clock 밖) · 막대: 쥔 바를 ms 옮긴다(t.toastTick — 끝에 닿으면 닫힘)
//   모션쥠: 곳 — 그 요소(와 안)의 CSS 모션을 걸리는 그 자리에서 멈춰 둔다(속성 · 자식이 바뀔 때마다 — 누르기 전에) · 모션놓음: 곳 — 멈춰 둔 것을 다시 돌린다.
//     CSS 모션의 끝(animationiteration 같은 사건)을 기다리는 컴포넌트를 쥔 시계(시각)로 검사할 때 — 모션은 page.clock 밖이라 실제 시간에 끝난다(모션 붙잡기)
//   보기: [{ 글 | 첫글자(88 Avatar의 ::before 첫 글자 — Avatar에 글 · 그린글 · 보이는글은 실패) | 그린글(시각적으로 숨긴 텍스트 .kui-sr-only · .kui-sr-block을 뺀 글 — 결정 174 C 뒤 「6」+숨긴 「6개」) | 보이는글 | 값 | 속성(이름) | 개수 | 보임 | 켜짐 | 가로넘침 | 쪽넘침 | 화면안 | 막힘 | 상자 | 폭비([안, 밖]) | 변수(--이름) | 스타일(이름) | 가로스크롤 | 포커스 | 포커스id | 스크롤 | 창 | 기록 | 요청 | 용어 | 주소 | 접근트리(가림: [정규식]) , 같음(「=이름」 · 「=이름+1」은 기억한 값) | 포함 | 최대 | 기억(이름) , 기다림(ms) }]
// 곳: "@아이디"는 data-testid, 그 뒤는 Playwright 고르개(" >> "로 잇기) — 예: "@live >> role=link[name=\"다음 페이지\"]"
// 보기마다 실제 값을 남긴다 — 사본과 패키지의 값을 check-judgement가 맞대어 본다(같지 않으면 결함)
import { readFileSync } from "node:fs"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"

import {
  Fail,
  WAIT_MS,
  clockRun,
  focusSettled,
  hydratedPage,
  pressTwice,
  setViewport,
  typeInto,
} from "./lib.mjs"

export const TABLE_PATH = path.resolve(
  import.meta.dirname,
  "../docs/판정-표.json"
)
export const GROUPS = ["가장자리", "동시 요청", "시간", "기준 주소"]
/** 사본과 패키지를 맞대는 기대 — 한 곳에서는 값이 있는지만 본다 */
export const SAME_AS_COPY = "사본과 같음"

export function loadTable(file = TABLE_PATH) {
  return JSON.parse(readFileSync(file, "utf8"))
}

/** 테스트를 도는 행 — 테스트 셀이 있는 행 */
export const runnable = (table) => table.줄.filter((r) => r.테스트)

const sel = (s) =>
  s.replace(/(^|\s|>>\s*)@([\w가-힣-]+)/g, '$1[data-testid="$2"]')
const norm = (v) => (v ?? "").replace(/\s+/g, " ").trim()

async function observe(t, check) {
  const { page } = t
  const loc = (s) => page.locator(sel(s)).first()
  // 글 · 그린글 · 보이는글이 Avatar 자체를 가리키면 멈춤 대신 이유 하나로 실패 — 첫 글자는 CSS 생성 글(::before)이라 DOM 글이 아니다(「첫글자」로)
  for (const k of ["글", "그린글", "보이는글"])
    if (
      k in check &&
      (await loc(check[k]).evaluate((el) => el.matches('[data-slot="avatar"]')))
    )
      throw new Fail(
        `${k} ${check[k]} — Avatar 첫 글자는 CSS 생성 글(::before)이라 DOM 글이 아니다. 「첫글자」 보기로`
      )
  if ("글" in check) return norm(await loc(check.글).textContent())
  // 첫글자 — 88 Avatar의 그린 첫 글자(::before content: attr(data-initial) — 이름 = 보이는 글 · axe label-content-name-mismatch). 사진 · 사람 그림이면 ""
  if ("첫글자" in check)
    return loc(check.첫글자).evaluate((el) => {
      const f = el.matches("[data-initial]")
        ? el
        : el.querySelector("[data-initial]")
      if (!f) return ""
      const c = getComputedStyle(f, "::before").content
      return c === "none" ? "" : c.replace(/^"|"$/g, "")
    })
  // 그린글 — 화면에 그린 글만(시각적으로 숨긴 텍스트 빼고). 「글」(textContent)은 시각적으로 숨긴 텍스트까지 붙여 읽는다 — 결정 174 C(24ced16)가 개수 배지 · 빈 값 · 차트에
  //   시각적으로 숨긴 텍스트를 더한 뒤 「6」이 「66개」로 읽혀 판정 7행이 실패(2026-12-11). 시각적으로 숨긴 텍스트는 check:a11y · 컴포넌트 테스트 srText가 검사한다
  if ("그린글" in check)
    return norm(
      await loc(check.그린글).evaluate((el) => {
        const c = el.cloneNode(true)
        for (const h of c.querySelectorAll(".kui-sr-only, .kui-sr-block"))
          h.remove()
        return c.textContent
      })
    )
  if ("보이는글" in check) return norm(await loc(check.보이는글).innerText())
  if ("값" in check) return loc(check.값).inputValue()
  if ("속성" in check)
    return loc(check.속성).getAttribute(check.이름, { timeout: WAIT_MS })
  if ("개수" in check) return page.locator(sel(check.개수)).count()
  if ("보임" in check) return loc(check.보임).isVisible()
  if ("켜짐" in check) return loc(check.켜짐).isChecked()
  if ("막힘" in check)
    return loc(check.막힘).evaluate(
      (el) =>
        el.disabled === true || el.getAttribute("aria-disabled") === "true"
    )
  if ("가로넘침" in check)
    return loc(check.가로넘침).evaluate((el) =>
      Math.max(0, Math.round(el.scrollWidth - el.clientWidth))
    )
  if ("쪽넘침" in check)
    return page.evaluate(() =>
      Math.max(
        0,
        document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      )
    )
  if ("포커스" in check)
    return page.evaluate(() => {
      const el = document.activeElement
      return (
        el?.closest("[data-testid]")?.getAttribute("data-testid") ??
        el?.tagName.toLowerCase() ??
        ""
      )
    })
  if ("스크롤" in check) return page.evaluate(() => Math.round(window.scrollY))
  if ("창" in check) return page.evaluate((k) => window[k] ?? null, check.창)
  if ("기록" in check) return page.evaluate(() => history.length)
  if ("스타일" in check)
    return loc(check.스타일).evaluate(
      (el, n) => getComputedStyle(el).getPropertyValue(n),
      check.이름
    )
  // 서버에서 화면을 받은 수(RSC 요청 — 미리 받기 빼고). 테스트.요청셈이 있을 때만 센다
  if ("요청" in check) return t.rsc.length
  // 빈칸으로 나눈 낱말의 [수, 서로 다른 수] — 같은 키가 몇 번 나갔는지
  if ("낱말" in check) {
    const w = norm(await loc(check.낱말).textContent())
      .split(" ")
      .filter(Boolean)
    return [w.length, new Set(w).size]
  }
  if ("변수" in check)
    return page.evaluate(
      (n) =>
        getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
      check.변수
    )
  if ("폭비" in check) {
    const [a, b] = await Promise.all(
      check.폭비.map((x) =>
        loc(x).evaluate((el) => el.getBoundingClientRect().width)
      )
    )
    return Math.round((a / b) * 100) / 100
  }
  if ("상자" in check)
    return loc(check.상자).evaluate((el) => {
      const r = el.getBoundingClientRect()
      return [Math.round(r.width * 2) / 2, Math.round(r.height * 2) / 2]
    })
  if ("가로스크롤" in check)
    return loc(check.가로스크롤).evaluate((el) => Math.round(el.scrollLeft))
  if ("화면안" in check)
    return loc(check.화면안).evaluate((el) => {
      const r = el.getBoundingClientRect()
      return (
        r.left >= -0.5 &&
        r.top >= -0.5 &&
        r.right <= innerWidth + 0.5 &&
        r.bottom <= innerHeight + 0.5
      )
    })
  if ("포커스id" in check)
    return page.evaluate(() => document.activeElement?.id ?? "")
  if ("주소" in check) {
    const u = new URL(page.url())
    return `${u.pathname}${u.search}${u.hash}`
  }
  if ("접근트리" in check) {
    // 늦게 오는 조각(스트리밍 · 늦은 상태 글)이 있으면 그림이 멈출 때까지 — 0.3초 사이 두 번 같을 때(5초까지)
    // 가림 — 서버마다 다른 값(데모 서버가 그린 차례처럼)을 지운다. 지운 위치는 표에 적는다
    const snap = async () => {
      let v = await loc(check.접근트리).ariaSnapshot()
      for (const re of check.가림 ?? [])
        v = v.replace(new RegExp(re, "g"), "(가림)")
      return v
    }
    const end = Date.now() + 5000
    let a = await snap()
    for (;;) {
      await page.waitForTimeout(300)
      const b = await snap()
      if (b === a || Date.now() > end) return b
      a = b
    }
  }
  throw new Fail(`모르는 보기 — ${JSON.stringify(check)}`)
}

/** 「같음」이 "=이름"이면 앞에서 「기억」으로 남긴 값과 견준다(누르기 앞뒤의 상자 · 값이 같은지) */
const want = (check, mem) => {
  if (typeof check.같음 !== "string" || !check.같음.startsWith("="))
    return check.같음
  // "=앞+1" — 기억한 수에 더한 값
  const [, name, plus] = /^=([^+]+)(?:\+(\d+))?$/.exec(check.같음)
  return plus ? mem[name] + Number(plus) : mem[name]
}
const matches = (got, check, mem = {}) => {
  if ("기억" in check) return true
  if ("최대" in check) return typeof got === "number" && got <= check.최대
  if ("포함" in check)
    return typeof got === "string" && got.includes(check.포함)
  if (check.같음 === SAME_AS_COPY) return typeof got === "string" && !!got
  return isDeepStrictEqual(got, want(check, mem))
}

/** 하이드레이션 후(커밋 · 효과까지 — tests/lib.mjs hydratedPage)에 그 요소가 있을 때까지 — 하이드레이션 전에 누른 것은 사라진다.
 *  하이드레이션 후 문서에 있는 요소는 React가 그린 것이거나 끝내 하이드레이션되지 않는 것이라 요소의 키를 따로 보지 않는다 */
async function hydrated(el) {
  await hydratedPage(el.page())
  await el.waitFor({ state: "attached", timeout: WAIT_MS }).catch(() => {})
}

async function act(t, step) {
  const { page } = t
  const loc = (s) => page.locator(sel(s)).first()
  const ready = async (s) => {
    const el = loc(s)
    await hydrated(el)
    return el
  }
  // 누름 · 올림 · 포커스 — 화면 밖이면 먼저 굴리고 그 스크롤이 끝난 뒤에. Playwright는 누르기 직전에 굴리는데 그 스크롤 사건은 누른 뒤의 프레임에 온다 —
  //   패널 · 툴팁은 트리거 둘레가 스크롤되면 닫히므로(react-aria useCloseOnScroll) 열린 지 0.16초 만에 사라진다. 빠른 기계는 닫히기 전에 읽어
  //   통과였다(combo-box/가2 2026-12-12 · 주입 SLOWMO=500 옛 패턴 늘 실패)
  const inView = async (s) => {
    const el = await ready(s)
    await el.scrollIntoViewIfNeeded()
    await t.scrolledTo(null)
    return el
  }
  if ("누름" in step) return (await inView(step.누름)).click()
  // 숨은 라디오 · 체크 — 라벨 너머의 입력을 고른다
  if ("고름" in step) return (await ready(step.고름)).check({ force: true })
  if ("뒤로" in step) return page.goBack({ waitUntil: "commit" })
  if ("앞으로" in step) return page.goForward({ waitUntil: "commit" })
  if ("요청0" in step) return (t.rsc.length = 0)
  // 빠르게 두 번 — 두 번째 클릭은 요소의 지금 위치로(tests/lib.mjs pressTwice — 첫 클릭이 건 모션에 옆 것을 누르지 않게)
  if ("두번" in step) return pressTwice(page, await inView(step.두번))
  // 한 일감에서 두 번 — 첫 클릭이 과녁을 치우는 것(맨 위로 — 10). 실제 클릭 둘이면 부하에서 둘째가 사라진 버튼 아래에 닿는다
  if ("한번에두번" in step)
    return (await inView(step.한번에두번)).evaluate((el) => {
      el.click()
      el.click()
    })
  if ("내림" in step)
    return page.evaluate(
      (v) =>
        window.scrollTo({
          top: v === "끝" ? document.documentElement.scrollHeight : v,
          behavior: "instant",
        }),
      step.내림
    )
  if ("연타" in step) {
    // 앞의 클릭이 처리되기 전에 — 기다리지 않고 잇달아 보낸다
    // 스크롤 · 헤더(80)가 멈추고 그 요소가 움직이지 않을 때의 위치 — 움직이는 중의 좌표를 누르면 옆을 누른다
    const el = await inView(step.연타)
    const box = await t.box(el)
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
    for (let i = 0; i < step.번; i++) await page.mouse.click(x, y)
    return
  }
  if ("채움" in step) return (await ready(step.채움)).fill(step.값)
  // 치기 · 키는 앱이 미룬 포커스 이동이 끝난 뒤(tests/lib.mjs focusSettled — stats-toolbar/시1 2026-12-03)
  if ("침" in step) return typeInto(page, await ready(step.침), step.글)
  if ("키" in step) {
    await focusSettled(page)
    return step.곳
      ? (await ready(step.곳)).press(step.키)
      : page.keyboard.press(step.키)
  }
  if ("포커스" in step) return (await inView(step.포커스)).focus()
  if ("올림" in step) return (await inView(step.올림)).hover()
  if ("창값" in step)
    return page.evaluate((o) => Object.assign(window, o), step.창값)
  if ("멈춤" in step) return page.clock.pauseAt(new Date(step.멈춤))
  if ("시계" in step) return clockRun(page, step.시계)
  if ("시각" in step) return page.clock.setFixedTime(new Date(step.시각))
  if ("막대쥠" in step) return t.holdToasts()
  if ("막대" in step) return t.toastTick(step.막대)
  if ("모션쥠" in step) return loc(step.모션쥠).evaluate(holdMotion)
  if ("모션놓음" in step) return loc(step.모션놓음).evaluate(freeMotion)
  if ("너비" in step)
    return setViewport(page, { width: step.너비, height: 900 })
  if ("기다림" in step)
    return loc(step.기다림).waitFor({ state: "visible", timeout: WAIT_MS })
  if ("사라짐" in step)
    return loc(step.사라짐).waitFor({ state: "detached", timeout: WAIT_MS })
  if ("쉼" in step) return page.waitForTimeout(step.쉼)
  throw new Fail(`모르는 하기 — ${JSON.stringify(step)}`)
}

/** 모션쥠 — 그 요소(와 안)에 걸리는 CSS 모션을 바로 멈춘다. 속성 · 자식이 바뀔 때(data-turning처럼 모션을 거는 표시)마다 다시 본다 */
const holdMotion = (el) => {
  const held = new Set()
  const pause = () => {
    for (const a of el.getAnimations({ subtree: true }))
      if (a.playState === "running") {
        a.pause()
        held.add(a)
      }
  }
  const mo = new MutationObserver(pause)
  mo.observe(el, { attributes: true, childList: true, subtree: true })
  pause()
  el.__kuiMotion = { mo, held }
}
/** 모션놓음 — 모션쥠으로 멈춘 것을 다시 돌린다 */
const freeMotion = (el) => {
  const h = el.__kuiMotion
  if (!h) throw new Error("모션쥠 없이 모션놓음")
  h.mo.disconnect()
  for (const a of h.held) if (a.playState === "paused") a.play()
  delete el.__kuiMotion
}

/** 열기 전에 심는 것(준비) — 브라우저 밖의 것을 테스트가 정한다. 이름만 표에 적는다 */
const PREPARE = {
  // 클립보드 API가 됨 — 넣은 글은 window.__got
  클립보드됨: () => {
    window.__got = []
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      get: () => ({
        writeText: async (v) => {
          window.__got.push(v)
        },
      }),
    })
  },
  // 저장이 막힌 창 — localStorage를 읽기만 해도 던진다(사생활 모드 · 막힌 저장소)
  저장막힘: () => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("막힘", "SecurityError")
      },
    })
  },
  // 인쇄 창 대신 센다 — window.__prints
  인쇄셈: () => {
    window.__prints = 0
    window.print = () => {
      window.__prints++
    }
  },
}

/** 행 하나를 돈다 — 보기마다의 실제 값(사본 ↔ 패키지 맞대기에 씀)을 돌려준다. 기대와 다르면 Fail */
export async function runRow(t, row) {
  const spec = row.테스트
  for (const name of spec.준비 ?? []) {
    if (!PREPARE[name]) throw new Fail(`모르는 준비 — ${name}`)
    await t.page.addInitScript(PREPARE[name])
  }
  t.rsc = []
  if (spec.요청셈)
    t.page.on("request", (r) => {
      const h = r.headers()
      if (h.rsc !== "1") return
      if (h["next-router-prefetch"] || h["next-router-segment-prefetch"]) return
      t.rsc.push(r.url())
    })
  if (spec.시각) await t.page.clock.install({ time: new Date(spec.시각) })
  // 멈춰열기 — 열기 전부터 시계를 멈춘다(붙자마자 도는 타이머의 처음 모습을 볼 때). 그 밖에는 열고 나서 멈춘다
  if (spec.시각 && spec.멈춰열기)
    await t.page.clock.pauseAt(new Date(Date.parse(spec.시각) + 1000))
  if (spec.고정시각) await t.page.clock.setFixedTime(new Date(spec.고정시각))
  await t.open(spec.열기 ?? {})
  // 심은 시계는 실제 시간을 따라 흐른다 — 열고 나서 멈춰 「시계」 행만 시간을 옮기게 한다(10분 뒤 자리에서 멈춤)
  if (spec.시각 && !spec.멈춰열기)
    await t.page.clock.pauseAt(new Date(Date.parse(spec.시각) + 600_000))
  const seen = []
  const wrong = []
  const mem = {}
  const look = async (check) => {
    // 바뀌는 데 시간이 걸리는 화면 — 맞을 때까지 다시 본다(시계를 멈춘 행에서도 실제 시간으로 기다린다). 끝까지 다르면 마지막 값으로 실패
    const end =
      Date.now() + (check.기다림 ?? Number(process.env.JUDGE_WAIT ?? WAIT_MS))
    let got
    let prev
    let read = false
    let still = false
    for (;;) {
      try {
        got = await observe(t, check)
      } catch (e) {
        if (e instanceof Fail) throw e
        got = `(못 읽음: ${String(e.message).split("\n")[0].slice(0, 120)})`
      }
      // 「기억」은 바뀌는 중의 첫 값을 남기지 않는다 — 0.1초 사이 두 번 같을 때(멈춘 값)를 남긴다(expect.poll처럼 다시 읽음 · 심은 시계와 상관없는 실제 시간)
      still = read && isDeepStrictEqual(got, prev)
      prev = got
      read = true
      if ("기억" in check ? still : matches(got, check, mem)) break
      if (Date.now() > end) break
      await t.page.waitForTimeout(100)
    }
    if ("기억" in check && !still)
      wrong.push(
        `기억 ${JSON.stringify(Object.values(check)[0])}: 값이 멈추지 않음 ${JSON.stringify(got)}`
      )
    // 「최대」는 판정(넘지 않음)을 남긴다 — 0과 1이 엔진 · 때에 따라 갈려도 같은 결과로 맞댄다
    if ("기억" in check) mem[check.기억] = got
    seen.push("최대" in check ? matches(got, check) : got)
    // 틀린 보기를 모두 적는다 — 한 행에서 무엇이 어긋났는지 한 번에 보이게
    if (!matches(got, check, mem))
      wrong.push(
        `${Object.keys(check)[0]} ${JSON.stringify(Object.values(check)[0])}: ${JSON.stringify(got)} ≠ ${JSON.stringify(check.포함 ?? check.최대 ?? want(check, mem))}${"포함" in check ? "(포함)" : "최대" in check ? "(최대)" : ""}`
      )
  }
  // 하기 사이의 「봄」은 그 자리에서 보는 보기(시계를 옮기기 전후를 한 행에서)
  for (const step of spec.하기 ?? [])
    if ("봄" in step) await look(step.봄)
    else await act(t, step)
  for (const check of spec.보기) await look(check)
  if (wrong.length) throw new Fail(wrong.join(" ／ "))
  return seen
}

/** 표의 형식 검사 — 테스트 전에(빠진 셀 · 모르는 종류 · 컴포넌트 × 종류의 빈칸) */
export function checkShape(table, parts, cover = parts) {
  const errors = []
  const ids = new Set()
  for (const r of table.줄) {
    const where = r.id ?? JSON.stringify(r).slice(0, 60)
    if (!r.id) errors.push(`id 없음 — ${where}`)
    else if (ids.has(r.id)) errors.push(`id 겹침 — ${r.id}`)
    ids.add(r.id)
    if (!GROUPS.includes(r.갈래))
      errors.push(`${where} — 모르는 그룹 ${r.갈래}`)
    if (!r.컴포넌트?.쪽 || !r.컴포넌트?.번호 || !r.컴포넌트?.이름)
      errors.push(`${where} — 컴포넌트(번호 · 이름 · 쪽) 빠짐`)
    for (const k of ["요청", "기대", "근거"])
      if (!r[k]) errors.push(`${where} — ${k} 빠짐`)
    const marks = ["테스트", "해당없음", "뺌", "자리"].filter((k) => k in r)
    if (marks.length !== 1)
      errors.push(
        `${where} — 테스트 · 해당없음 · 뺌 · 자리 가운데 하나만(지금 ${marks.join(" · ") || "없음"})`
      )
    if (r.테스트 && !r.테스트.보기?.length) errors.push(`${where} — 보기 없음`)
    // 같은 곳을 따로 여러 번 누르는 동시 요청 행 — 클릭 사이의 실제 시간은 부하에 따라 늘어난다(2026-12-03 attempt-key/동1:
    // 가짜 서버 300ms 안에 두 번째 클릭이 들어가야 했는데 firefox 묶음 부하에서 늦어 새 키 [2,2]). 첫 클릭이 연 창(응답 · 타이머) 안에
    // 빠르게 두 번 · 연타도 같다(2026-12-12 button-link/동1: 0.5초 막음이 부하에서 풀려 두 번째 클릭이 다시 받음 — 주입 DOUBLE_GAP=1500 · SLOWMO=500).
    // 둘째가 들어가야 하면 시계를 심고(시각) 「시계」로 옮기거나 창값 · 막대쥠으로 잡는다. 결과가 클릭 사이 시간과 무관하면 「시계무관: 이유」
    if (
      r.테스트 &&
      r.갈래 === "동시 요청" &&
      !r.테스트.시각 &&
      !r.테스트.시계무관
    ) {
      const steps = r.테스트.하기 ?? []
      const presses = steps.filter((s) => "누름" in s).map((s) => s.누름)
      const held = steps.some((s) => "창값" in s || "막대쥠" in s)
      const quick = steps.some((s) => "두번" in s || "연타" in s)
      if (!held && (quick || presses.some((p, i) => presses.indexOf(p) !== i)))
        errors.push(
          `${where} — 같은 곳을 여러 번 누르는 동시 요청 행: 시계를 심거나(시각 + 하기 「시계」) 창값 · 막대쥠으로 잡거나, 시간과 무관하면 「시계무관: 이유」`
        )
    }
  }
  // Avatar 페이지의 아바타 칸(@person… 말고 — Person은 이름 글이 있음)을 글 · 그린글 · 보이는글로 읽지 않는다 — 첫 글자는 CSS 생성 글(「첫글자」로)
  for (const r of table.줄)
    if (r.컴포넌트?.쪽 === "avatar")
      for (const b of r.테스트?.보기 ?? [])
        for (const k of ["글", "그린글", "보이는글"])
          if (k in b && !/^@person/.test(b[k]))
            errors.push(
              `${r.id} — ${k} ${b[k]}: Avatar 첫 글자는 CSS 생성 글(::before)이라 DOM 글로 읽히지 않는다 — 「첫글자」 보기로`
            )
  // 컴포넌트 페이지마다 종류 넷이 모두 있어야 한다 — 해당 없으면 「해당없음」 행으로
  for (const slug of cover)
    for (const g of GROUPS)
      if (!table.줄.some((r) => r.컴포넌트?.쪽 === slug && r.갈래 === g))
        errors.push(`${slug} × ${g} — 행 없음(해당 없으면 「해당없음」 행)`)
  for (const r of table.줄)
    if (r.컴포넌트?.쪽 && !parts.includes(r.컴포넌트.쪽))
      errors.push(`${r.id} — 컴포넌트 페이지 ${r.컴포넌트.쪽}이 등록표에 없음`)
  return errors
}
