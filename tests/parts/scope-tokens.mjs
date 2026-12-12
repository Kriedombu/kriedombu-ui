// 스코프(Scope) 공용 — 05 60-33 · 00-공통 3. 데모 페이지 하나를 빌려 페이지의 밀도 · radius 위에 스코프를 얹어 검사한다
// 누락 기능 G12 — 스코프 모드가 그 앱 테마(themeToCss root · 이름 테마)의 다크 · 라이트 값을 따르는가 · 반전 패널 역할이 모드마다 뒤집히는가(직접 계산이 아니라 계산된 값으로)
import { createTheme, themeToCss } from "../../components/theme/create-theme.ts"
import { darrenWeb } from "../../components/theme/darren.ts"

// 검사하는 역할 — 조사 G12 1-3 표의 짝(패널 · 글 · 고른 칸 · 올린 칸 · primary 버튼 · 링크 · 포커스 · 강조)과 반전 패널
const ROLES = [
  "surface",
  "foreground",
  "sel",
  "hover",
  "action",
  "link",
  "focus",
  "accent",
  "inverse",
  "inverse-foreground",
]
// 가짜 앱 프리셋(웹 d-l1 시드 #dc284c — 패키지 기본 대런 녹색과 값이 다름) · 루트 선택자는 <html>의 테스트 속성
const PRESET = createTheme({ seed: "#dc284c" })
const ROOT = ':root[data-kui-test-preset="d-l1"]'
const PRESET_CSS = themeToCss(PRESET, { root: ROOT })
/** 겹친 상자(바깥 → 안 속성 목록)의 맨 안에서 역할 값들 — 상자는 데모 페이지 스코프 안에 붙였다 뗌 */
const rolesIn = (t, chain) =>
  t.page
    .evaluate(
      ([c, names]) => {
        const host = document.querySelector(`[data-slot="scope"]`)
        let at = host
        const top = []
        for (const attrs of c) {
          const box = document.createElement("div")
          box.className = "kui-scope"
          for (const [k, v] of Object.entries(attrs)) box.setAttribute(k, v)
          at.append(box)
          top.push(box)
          at = box
        }
        const s = getComputedStyle(at)
        const out = Object.fromEntries(
          names.map((n) => [n, s.getPropertyValue(`--${n}`).trim()])
        )
        top[0]?.remove()
        return out
      },
      [chain, ROLES]
    )
    .then((out) =>
      Object.fromEntries(Object.entries(out).map(([k, v]) => [k, hex(v)]))
    )
/** 같은 색의 표기 차(#fff ↔ #ffffff · 대소문자)를 제거 — 테마 CSS는 짧은 hex로 쓰고 테마 데이터는 긴 hex를 들고 있다 */
const hex = (v) =>
  typeof v === "string" && /^#[0-9a-f]{3}$/i.test(v)
    ? `#${[...v.slice(1)].map((c) => c + c).join("")}`.toLowerCase()
    : typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)
      ? v.toLowerCase()
      : v
const pick = (roles) => Object.fromEntries(ROLES.map((n) => [n, hex(roles[n])]))
/** 앱 프리셋 CSS를 붙이고 <html>에 루트 속성 — 데모 테마(대런)와 같은 kriedombu.theme 레이어에 들어감 */
const attachPreset = (t) =>
  t.page.evaluate(
    ([css]) => {
      const style = document.createElement("style")
      style.dataset.kuiTest = "preset"
      style.textContent = css
      document.head.append(style)
      document.documentElement.setAttribute("data-kui-test-preset", "d-l1")
    },
    [PRESET_CSS]
  )
const read = (t, attrs, name) =>
  t.page.evaluate(
    ([a, n]) => {
      const box = document.createElement("div")
      for (const [k, v] of Object.entries(a)) box.setAttribute(k, v)
      box.className = "kui-scope"
      const probe = document.createElement("span")
      probe.textContent = "글"
      box.append(probe)
      document.querySelector(`[data-slot="scope"]`).append(box)
      const s = getComputedStyle(probe)
      const v = n === "color" ? s.color : s.getPropertyValue(n).trim()
      box.remove()
      return v
    },
    [attrs, name]
  )

export default {
  slug: "button",
  tests: {
    "radius만 바꾼 스코프 — 밀도는 페이지에서 물려받고 radius 값만 바뀜":
      async (t) => {
        for (const [d, up, base] of [
          ["compact", "6px", "4px"],
          ["regular", "8px", "6px"],
          ["roomy", "12px", "8px"],
        ]) {
          await t.open({ density: d, radius: "up" })
          t.eq(await read(t, {}, "--kui-c-r"), up, `${d} 페이지`)
          t.eq(
            await read(t, { "data-radius": "base" }, "--kui-c-r"),
            base,
            `${d} 스코프 base`
          )
          await t.open({ density: d, radius: "base" })
          t.eq(
            await read(t, { "data-radius": "up" }, "--kui-c-r"),
            up,
            `${d} 스코프 up`
          )
        }
      },
    "다크 스코프 — 글은 페이지의 글색이 아니라 스코프 테마의 글색": async (
      t
    ) => {
      await t.open({ mode: "light" })
      const page = await read(t, {}, "color")
      const dark = await read(t, { "data-theme": "dark" }, "color")
      t.ok(page !== dark, `페이지 ${page} · 스코프 ${dark}`)
      const want = await t.page.evaluate(() => {
        const box = document.createElement("div")
        box.setAttribute("data-theme", "dark")
        const i = document.createElement("i")
        i.style.color = "var(--foreground)"
        box.append(i)
        document.querySelector(`[data-slot="scope"]`).append(box)
        const v = getComputedStyle(i).color
        box.remove()
        return v
      })
      t.eq(dark, want, "스코프의 foreground")
    },
    "누락 기능 G12-1 · 2 — 프리셋 앱(themeToCss root)에서 스코프 다크 · 라이트가 그 프리셋의 값(페이지 라이트 · 페이지 다크 · 겹침)":
      async (t) => {
        await t.open({ mode: "light" })
        await attachPreset(t)
        t.eq(
          await rolesIn(t, []),
          pick(PRESET.light),
          "페이지 라이트 = 프리셋 라이트"
        )
        t.eq(
          await rolesIn(t, [{ "data-theme": "dark" }]),
          pick(PRESET.dark),
          "페이지 라이트 · 스코프 다크 = 프리셋 다크(HeroUI 기본 다크 · 페이지 값 섞임 없음)"
        )
        t.eq(
          await rolesIn(t, [
            { "data-theme": "dark" },
            { "data-theme": "light" },
          ]),
          pick(PRESET.light),
          "다크 스코프 안 라이트 스코프 = 프리셋 라이트"
        )
        await t.open({ mode: "dark" })
        await attachPreset(t)
        t.eq(
          await rolesIn(t, []),
          pick(PRESET.dark),
          "페이지 다크 = 프리셋 다크"
        )
        t.eq(
          await rolesIn(t, [{ "data-theme": "light" }]),
          pick(PRESET.light),
          "페이지 다크 · 스코프 라이트 = 프리셋 라이트(기본 테마 라이트가 아님)"
        )
      },
    "누락 기능 G12-3 — 이름 테마: 다크 페이지 안 라이트 스코프는 라이트 · 라이트 페이지 안 다크 스코프는 다크":
      async (t) => {
        await t.open({ mode: "dark" })
        t.eq(
          await rolesIn(t, [
            { "data-kui-theme": "web", "data-theme": "light" },
          ]),
          pick(darrenWeb.light),
          "다크 페이지 · 이름 web 라이트 스코프"
        )
        t.eq(
          await rolesIn(t, [
            { "data-kui-theme": "web", "data-theme": "dark" },
            { "data-kui-theme": "web", "data-theme": "light" },
          ]),
          pick(darrenWeb.light),
          "이름 web 다크 스코프 안 라이트 스코프(Scope가 합친 속성 그대로)"
        )
        t.eq(
          await rolesIn(t, [{ "data-kui-theme": "web" }]),
          pick(darrenWeb.dark),
          "다크 페이지 · 모드 없는 이름 스코프는 페이지 다크"
        )
        await t.open({ mode: "light" })
        t.eq(
          await rolesIn(t, [{ "data-kui-theme": "web", "data-theme": "dark" }]),
          pick(darrenWeb.dark),
          "라이트 페이지 · 이름 web 다크 스코프"
        )
      },
  },
}
