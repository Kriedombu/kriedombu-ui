// 부품 시험의 도구 — 시험 파일(tests/parts/*.mjs)은 { slug, tests: { 이름: async (t) => {} } }를 기본으로 내보낸다
// t = { page, engine, base, open(질의), $, rect, css, eq, ok, near, press, sees, name, role }
import { isDeepStrictEqual } from "node:util"

export class Fail extends Error {}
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

/** 화면 하나 — 부품 쪽을 연다 */
export function tools({ page, engine, base, slug }) {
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
      const q = new URLSearchParams(query).toString()
      await page.goto(`${base}/parts/${slug}${q ? `?${q}` : ""}`, {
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
