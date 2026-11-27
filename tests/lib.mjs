// 부품 시험의 도구 — 시험 파일(tests/parts/*.mjs)은 { slug, tests: { 이름: async (t) => {} } }를 기본으로 내보낸다
// t = { page, engine, base, open(질의), $, rect, css, eq, ok, near, press, sees, name, role }
import { isDeepStrictEqual } from "node:util"

export class Fail extends Error {}

/**
 * 새 탭(보조 키 · 가운데 누름 · target=_blank)을 기다리는 한도 — 기다리는 것은 탭이 생기고 그 주소로 가기 시작하는 조건이고 이 수는 끊는 자리일 뿐이다.
 * 부하(파이어폭스 여섯 벌 × 일꾼 셋)에서 탭이 생기는 데 0.7-28초가 걸렸다(잼 — 36 UC-36-06 · 38 UC-38-05 · 100 UC-100-06 · 61 UC-61-07)
 */
export const NEW_TAB_TIMEOUT = 60000
export const ok = (v, what) => {
  if (!v) throw new Fail(what)
}
export const eq = (a, b, what) => {
  if (!isDeepStrictEqual(a, b))
    throw new Fail(`${what}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`)
}
export const near = (a, b, tol, what) => {
  if (Math.abs(a - b) > tol) throw new Fail(`${what}: ${a} ≠ ${b} (±${tol})`)
}

/** 화면 하나 — 부품 쪽(/parts/<slug>)을 연다. 견본 화면 시험(tests/screens)은 path(그 화면의 주소)를 준다 */
export function tools({ page, engine, base, slug, path }) {
  const at = path ?? `/parts/${slug}`
  const $ = (s) =>
    page
      .locator(s.startsWith("@") ? `[data-testid="${s.slice(1)}"]` : s)
      .first()
  return {
    page,
    engine,
    base,
    $,
    ok,
    eq,
    near,
    open: async (query = {}) => {
      // 화면 주소에 이미 있는 값은 query가 덮는다
      const u = new URL(at, "http://x")
      for (const [k, v] of Object.entries(query)) u.searchParams.set(k, v)
      await page.goto(`${base}${u.pathname}${u.search}`, {
        waitUntil: "load",
      })
      await page.evaluate(() => document.fonts.ready)
      // 붙은 뒤(하이드레이션) — 시험마다 같은 자리에서 시작한다
      await page.waitForFunction(
        () =>
          Object.keys(document.querySelector("main") ?? {}).some((k) =>
            k.startsWith("__react")
          ),
        null,
        { timeout: 15000 }
      )
    },
    /**
     * 그 요소(와 감싼 것)의 움직임이 끝나고 자리가 그림 틀 frames(기본 2) 동안 같을 때까지 — 시각을 세지 않는다(부하에서 움직이는 중에 재던 흔들림).
     * 자리는 화면 기준이라 문서 스크롤도 셈(파이어폭스는 칸 초점의 스크롤을 다음 그림 틀에 함 — 그때는 frames 3).
     * waitForFunction은 약속을 돌려주는 판정을 기다리지 않고 바로 지나가므로(잼 — 약속 자체가 참으로 셈) evaluate를 되풀이한다
     */
    still: async (s, { timeout = 5000, frames = 2 } = {}) => {
      const sel = s.startsWith("@") ? `[data-testid="${s.slice(1)}"]` : s
      const end = Date.now() + timeout
      for (;;) {
        const ok = await page.evaluate(
          ([q, n]) =>
            new Promise((done) => {
              const el = document.querySelector(q)
              if (!el) return done(false)
              const box = () => JSON.stringify(el.getBoundingClientRect())
              const a = box()
              let k = 0
              requestAnimationFrame(function tick() {
                if (box() !== a) return done(false)
                if (++k < n) return requestAnimationFrame(tick)
                done(
                  // 그 요소나 감싼 것에 걸린 움직임 — 안쪽 막대 시계처럼 자리를 바꾸지 않는 것은 세지 않는다
                  !document.getAnimations().some((x) => {
                    const on = x.effect?.target
                    return on instanceof Element && on.contains(el)
                  })
                )
              })
            }),
          [sel, frames]
        )
        if (ok) return
        if (Date.now() > end)
          throw new Error(`${s} — ${timeout}ms 안에 움직임이 멈추지 않음`)
      }
    },
    rect: async (s) => {
      const r = await $(s).evaluate((el) => {
        const b = el.getBoundingClientRect()
        return {
          x: b.x,
          y: b.y,
          w: b.width,
          h: b.height,
          right: b.right,
          bottom: b.bottom,
        }
      })
      return r
    },
    css: (s, prop, pseudo) =>
      $(s).evaluate(
        (el, [p, ps]) => getComputedStyle(el, ps).getPropertyValue(p),
        [prop, pseudo ?? null]
      ),
    /** 역할 색의 실제 값(rgb) — 부품이 놓인 자리에서 */
    token: (s, name) =>
      $(s).evaluate((el, n) => {
        const d = document.createElement("i")
        d.style.color = `var(--${n})`
        el.append(d)
        const v = getComputedStyle(d).color
        d.remove()
        return v
      }, name),
    /** 접근 이름 · 역할 · 설명 */
    aria: (s) => $(s).ariaSnapshot(),
    focused: () =>
      page.evaluate(
        () =>
          document.activeElement?.getAttribute("data-testid") ??
          document.activeElement?.textContent?.trim().slice(0, 40) ??
          ""
      ),
    overflow: () =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      ),
    wait: (ms) => page.waitForTimeout(ms),
  }
}
