// 견본 화면 · 틀 시험이 함께 쓰는 도구 — 시험 파일은 { slug, path, tests }를 내보낸다(check-parts가 path로 연다)
//  - 시험마다 목 칸(쿠키 kui-ns)을 따로 연다: 동시에 도는 시험 · 세 엔진이 서로의 데이터를 바꾸지 않는다(검토 모드에서만 받는 쿠키)
//  - 상태 행렬: ?state=마다 폭 320 · 360 · 768 · 1280 가로 넘침 0 · 한 줄 꺾임 · 세로 가운데 1px(C-027) + 네 테마(웹 · 어드민 × 라이트 · 다크) axe 0
//  - 주소 대조(실행): 화면의 안쪽 링크가 모두 열리고(400 미만), 화면이 부른 /api가 목의 주소이고 404가 아님
//  - 같은 목적지 표(C-027): 같은 주소로 가는 링크 · 단추를 모양별로 모은다(검토 패키지 표의 원료 — scripts/same-destination.mjs)
import { readdirSync } from "node:fs"
import path from "node:path"

import { axe } from "../axe.mjs"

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

/** 목의 주소 — app/api 아래 route.ts의 경로(동적 칸은 정규식) */
export const API_ROUTES = (() => {
  const out = []
  const walk = (dir, rel) => {
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      if (d.isDirectory()) walk(path.join(dir, d.name), `${rel}/${d.name}`)
      else if (d.name === "route.ts")
        out.push(
          new RegExp(
            `^/api${rel.replace(/\[[^\]]+\]/g, "[^/]+")}$`.replace(
              "/api/",
              "/api/"
            )
          )
        )
    }
  }
  walk("app/api", "")
  return out
})()

const nsValue = () => `t-${Math.random().toString(36).slice(2, 12)}`

/** 목 칸을 새로 열고(쿠키) 사용자를 정한다 — user가 없으면 그 화면의 기본 사용자(검토 모드), "guest"면 손님 */
export async function begin(t, { user } = {}) {
  const ctx = t.page.context()
  await ctx.addCookies([{ name: "kui-ns", value: nsValue(), url: t.base }])
  if (user) {
    const r = await ctx.request.post(`${t.base}/api/review/login`, {
      data: { userId: user === "guest" ? null : user },
    })
    t.eq(r.status(), 204, `시험 로그인 ${user}`)
  }
}
/** 칸을 열고 화면을 연다 */
export async function start(t, query = {}, opts = {}) {
  await begin(t, opts)
  await t.open(query)
}

/** 고장 흉내 — 다음 요청 n번 */
export async function fault(t, kind, apiPath, times = 1) {
  const r = await t.page.context().request.post(`${t.base}/api/review/fault`, {
    data: { kind, path: apiPath, times },
  })
  t.eq(r.status(), 204, `고장 흉내 ${kind} ${apiPath}`)
}
/** 서버 효과 수 */
export async function effects(t) {
  const r = await t.page.context().request.get(`${t.base}/api/review/effects`)
  return r.json()
}
/** 브라우저가 보낸 POST /api/… 를 센다 */
export function posts(page, prefix = "/api/") {
  const list = []
  page.on("request", (r) => {
    if (r.method() !== "POST") return
    const u = new URL(r.url())
    if (u.pathname.startsWith(prefix))
      list.push({
        path: u.pathname,
        key: r.headers()["idempotency-key"] ?? null,
      })
  })
  return list
}

export const setTheme = (page, theme, mode) =>
  page.evaluate(
    ([t, m]) => {
      const html = document.documentElement
      for (const el of [html, ...document.querySelectorAll(".kui-scope")])
        el.dataset.kuiTheme = t
      html.setAttribute("data-theme", m)
      html.classList.remove(m === "dark" ? "light" : "dark")
      html.classList.add(m)
      html.style.colorScheme = m
    },
    [theme, mode]
  )

/** 지금 폭의 넘침 · 한 줄 꺾임 · 세로 가운데(C-027) — 넘친 것의 이름까지 */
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
          who = `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} ${el.closest("[data-slot]")?.dataset.slot ?? ""}`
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

/** 상태 하나 — 그 상태로 열고 폭 넷 · 테마 넷 */
export async function stateCheck(t, state, { query = {}, ready } = {}) {
  await begin(t)
  await t.open({ ...query, state })
  if (ready) await ready(t, state)
  const bad = []
  for (const w of WIDTHS) {
    await t.page.setViewportSize({ width: w, height: 900 })
    await t.wait(120)
    const m = await layoutFaults(t.page)
    if (m.over > 0) bad.push(`${w}px 가로 넘침 ${m.over} ${m.who}`)
    if (m.two) bad.push(`${w}px 두 줄로 꺾인 한 줄 ${m.two}`)
    if (m.row) bad.push(`${w}px 세로 가운데 1px 넘음 ${m.row}`)
  }
  await t.page.setViewportSize({ width: 1280, height: 900 })
  // 들어오는 움직임(토스트 · 알림 — 1초 안의 것)이 끝난 뒤에 색을 잰다. 토스트 남은 시간 막대 같은 긴 것은 기다리지 않는다
  const settle = () =>
    t.page.evaluate(() =>
      Promise.race([
        Promise.all(
          document
            .getAnimations()
            .filter((a) => {
              const tm = a.effect?.getTiming()
              // 도는 표시처럼 끝없는 것은 기다리지 않는다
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
  // 상태의 토스트(성공 · 경고)는 64의 시험이 잰다 — 나가는 움직임이 색 재기와 겹치지 않게 닫힌 뒤에
  await t.page
    .waitForFunction(
      () => !document.querySelector('[data-slot="toast"]'),
      null,
      { timeout: 10000 }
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

/** 상태 행렬을 시험 목록으로 — 상태마다 하나 */
export function stateTests(states = STATES, opts = {}) {
  return Object.fromEntries(
    states.map((s) => [
      `상태 ${s} — 폭 320 · 360 · 768 · 1280 넘침 0 · C-027 · 네 테마 axe 0`,
      (t) => stateCheck(t, s, opts),
    ])
  )
}

/** 주소 대조(실행) — 화면의 안쪽 링크가 열리고, 화면이 부른 /api가 목의 주소이며 404가 아님 */
export async function addressCheck(t, query = {}, { needLinks = true } = {}) {
  await begin(t)
  const calls = []
  t.page.on("response", (r) => {
    const u = new URL(r.url())
    if (
      u.pathname.startsWith("/api/") &&
      !u.pathname.startsWith("/api/review/")
    )
      calls.push([u.pathname, r.status()])
  })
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
  for (const [p, s] of calls) {
    if (!API_ROUTES.some((re) => re.test(p))) bad.push(`목에 없는 주소 ${p}`)
    if (s === 404 && !/\/(products|orders|reviews)\//.test(p))
      bad.push(`${p} → 404`)
  }
  if (needLinks) t.ok(hrefs.length > 0, "안쪽 링크가 없다")
  t.ok(!bad.length, bad.join(" / "))
  return { hrefs, calls }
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

/** 그 요소에 React가 붙었는지 */
export const hydrated = (t, sel) =>
  t.page.waitForFunction(
    (s) => {
      const el = document.querySelector(s)
      return Boolean(
        el && Object.keys(el).some((k) => k.startsWith("__reactProps"))
      )
    },
    sel,
    { timeout: 15000 }
  )

/** 조건이 될 때까지(시각에 매인 것은 지켜본다) */
export const until = (t, fn, arg, timeout = 8000) =>
  t.page.waitForFunction(fn, arg, { timeout })

/**
 * 검토 막대가 제 높이를 --kui-top-h(114)에 적을 때까지 — 붙은 뒤 효과에서 적으므로, 그 전에 재면 「셸 밖 최소 높이」가
 * 막대만큼 커 세로 스크롤이 생긴 것으로 잰다(부하의 웹킷 · 375에서 228 = 막대 높이)
 */
export const topBarWritten = (t) =>
  until(t, () => {
    const bar = document.querySelector("[data-review-top]")
    const v =
      parseFloat(
        document.documentElement.style.getPropertyValue("--kui-top-h")
      ) || 0
    return !bar || v >= bar.offsetHeight - 0.5
  })

/**
 * 문서를 y로 내리고 머리글이 줄어드는 움직임(80 · 0.2초 — 그동안 아래 내용이 16 올라감)이 끝날 때까지.
 * 시간을 세지 않는다 — 움직이는 동안 누르면 Playwright가 「자리 안 정함」으로 다시 시도하며 문서를 맨 위로 굴린다(부하에서 잼)
 */
export async function scrolledTo(t, y) {
  await t.page.evaluate((v) => window.scrollTo(0, v), y)
  await until(t, () => {
    const h = document.querySelector('[data-slot="site-header"]')
    return (
      (!h || h.hasAttribute("data-scrolled")) &&
      !(h?.getAnimations({ subtree: true }).length ?? 0)
    )
  })
}

/** 요소(sel)의 폭이 target이 되도록 화면 폭을 맞춘다 — 옆 막대 · 여백을 빼고 잰 부모 폭(컨테이너 쿼리 기준) */
export async function atParent(t, sel, target, height = 900) {
  const widthAt = async (vw) => {
    await t.page.setViewportSize({ width: vw, height })
    await t.wait(60)
    return t.page
      .locator(sel)
      .first()
      .evaluate((el) => el.getBoundingClientRect().width)
  }
  // 화면 폭에 따라 늘기만 하므로 두 갈래로 찾는다
  let lo = 320
  let hi = 2400
  for (let i = 0; i < 14 && lo <= hi; i++) {
    const mid = Math.floor((lo + hi) / 2)
    const w = await widthAt(mid)
    if (Math.abs(w - target) < 0.5) return mid
    if (w < target) lo = mid + 1
    else hi = mid - 1
  }
  throw new Error(`${sel}의 폭을 ${target}로 맞추지 못했다`)
}

/** 첫 POST(glob)는 서버가 처리한 뒤 응답을 잃는다(끊김) — 그 뒤는 그대로 */
export async function dropAfterServer(t, glob) {
  let n = 0
  await t.page.route(glob, async (route) => {
    if (route.request().method() !== "POST" || n++ > 0) return route.continue()
    await route.fetch()
    await route.abort("failed")
  })
}
/** 뒤로 가기 기록 수 */
export const historyLength = (t) => t.page.evaluate(() => history.length)

/** 겹치지 않는 칸의 열 수 — 같은 top을 가진 것의 수 */
export const columnsOf = (t, sel) =>
  t.page.locator(sel).evaluateAll((els) => {
    const tops = els.map((e) => Math.round(e.getBoundingClientRect().top))
    return tops.filter((v) => v === tops[0]).length
  })
