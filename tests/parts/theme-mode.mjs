// 106 useTheme · ThemeScript · ThemeSync — 명세 70의 시험 줄 · UC-106
import { createHash } from "node:crypto"

import { holdScripts } from "../behavior-lib.mjs"
import { hydrated } from "../overlay-lib.mjs"

const KEY = "kui-sample-theme"
const LIGHT = "#ffffff"
const DARK = "#12140f"
const html = (t) =>
  t.page.evaluate(() => {
    const h = document.documentElement
    return {
      theme: h.getAttribute("data-theme"),
      mode: h.getAttribute("data-theme-mode"),
      cls: h.classList.contains("dark") ? "dark" : "light",
      scheme: h.style.colorScheme,
    }
  })
const metas = (t) =>
  t.page.evaluate(() =>
    [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => [
      m.getAttribute("media") ?? "",
      m.getAttribute("content"),
    ])
  )
const stored = (t, key = KEY) =>
  t.page.evaluate((k) => localStorage.getItem(k), key)
const start = async (t) => {
  await t.open()
  await hydrated(t, '[data-testid="a-dark"]')
}
const isDarkBg = async (t) => {
  // 스타일이 붙을 때까지(투명이면 아직)
  await t.page.waitForFunction(
    () =>
      !/rgba\(0, 0, 0, 0\)|transparent/.test(
        getComputedStyle(document.body).backgroundColor
      ),
    null,
    { timeout: 10000 }
  )
  return t.page.evaluate(() => {
    const [r, g, b] = getComputedStyle(document.body)
      .backgroundColor.match(/\d+/g)
      .map(Number)
    return r + g + b < 200
  })
}

export default {
  slug: "theme-mode",
  tests: {
    "UC-106-01 첫 방문 · 기기 다크 · 느린 망 — 붙기 전부터 다크 · 흰 깜빡임 0 · 주소창 색":
      Object.assign(
        async (t) => {
          const release = await holdScripts(
            t,
            "/parts/theme-mode",
            '[data-testid="probe"]'
          )
          t.eq(
            await html(t),
            { theme: "dark", mode: "system", cls: "dark", scheme: "dark" },
            "붙기 전"
          )
          t.ok(await isDarkBg(t), "붙기 전 바탕이 어두움")
          t.eq(
            await metas(t),
            [
              ["(prefers-color-scheme: light)", LIGHT],
              ["(prefers-color-scheme: dark)", DARK],
            ],
            "주소창 색(기기 다크 → 다크 쪽 색)"
          )
          await release()
          t.eq(
            await html(t),
            { theme: "dark", mode: "system", cls: "dark", scheme: "dark" },
            "붙은 뒤도 같음"
          )
          t.eq(await t.$("@a-mode").textContent(), "system", "훅의 모드")
          t.eq(await t.$("@a-theme").textContent(), "dark", "훅의 테마")
        },
        { context: { colorScheme: "dark" } }
      ),
    "UC-106-02 다크로 저장 → 새로고침 첫 그림부터 다크 · 시스템이면 저장 값을 지움":
      async (t) => {
        await start(t)
        await t.$("@a-dark").click()
        t.eq(await stored(t), "dark", "저장")
        t.eq((await html(t)).theme, "dark", "바로 붙음")
        await t.page.unrouteAll()
        const release = await holdScripts(
          t,
          "/parts/theme-mode",
          '[data-testid="probe"]'
        )
        t.eq(
          await html(t),
          { theme: "dark", mode: "dark", cls: "dark", scheme: "dark" },
          "새로고침 붙기 전"
        )
        await release()
        await hydrated(t, '[data-testid="a-system"]')
        await t.$("@a-system").click()
        t.eq(await stored(t), null, "시스템은 지움")
        t.eq(await html(t), {
          theme: "light",
          mode: "system",
          cls: "light",
          scheme: "light",
        })
      },
    "UC-106-03 같은 탭의 다른 단추 · 다른 탭이 따라옴": async (t, { ctx }) => {
      await start(t)
      const other = await ctx.newPage()
      await other.goto(`${t.base}/parts/theme-mode`, { waitUntil: "load" })
      await other.waitForFunction(() =>
        Object.keys(
          document.querySelector('[data-testid="b-dark"]') ?? {}
        ).some((k) => k.startsWith("__reactProps"))
      )
      await t.$("@a-dark").click()
      t.eq(await t.$("@b-mode").textContent(), "dark", "같은 탭의 다른 묶음")
      await other.waitForFunction(
        () =>
          document.documentElement.getAttribute("data-theme") === "dark" &&
          document.querySelector('[data-testid="a-mode"]')?.textContent ===
            "dark"
      )
      await t.$("@b-light").click()
      await other.waitForFunction(
        () => document.documentElement.getAttribute("data-theme") === "light"
      )
      await other.close()
    },
    "UC-106-04 기기 설정 바뀜 — 시스템이면 따르고 저장 값이 있으면 그대로":
      async (t) => {
        await t.page.emulateMedia({ colorScheme: "light" })
        await start(t)
        await t.page.emulateMedia({ colorScheme: "dark" })
        await t.page.waitForFunction(
          () => document.documentElement.getAttribute("data-theme") === "dark"
        )
        t.eq(await t.$("@a-theme").textContent(), "dark", "시스템은 따름")
        await t.$("@a-light").click()
        await t.page.emulateMedia({ colorScheme: "light" })
        await t.page.emulateMedia({ colorScheme: "dark" })
        await t.wait(200)
        t.eq((await html(t)).theme, "light", "저장 값이 있으면 그대로")
        t.eq(await t.$("@a-theme").textContent(), "light", "훅도 라이트")
      },
    "UC-106-05 저장이 막힌 창 — 죽지 않고 이 탭에서만 기억": async (t) => {
      await t.page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          configurable: true,
          get() {
            throw new DOMException("막힘", "SecurityError")
          },
        })
      })
      await start(t)
      t.eq((await html(t)).mode, "system", "첫 그림은 시스템")
      await t.$("@a-dark").click()
      t.eq((await html(t)).theme, "dark", "다크")
      t.eq(await t.$("@b-mode").textContent(), "dark", "같은 탭은 따라옴")
      await t.$("@a-light").click()
      t.eq((await html(t)).theme, "light", "라이트")
    },
    "UC-106-06 · 10 열쇠가 다른 앱 값은 섞이지 않음 · 모르는 값은 시스템":
      async (t) => {
        await t.page.addInitScript(() => {
          if (sessionStorage.getItem("seeded")) return
          sessionStorage.setItem("seeded", "1")
          localStorage.setItem("admin-theme", "dark")
          localStorage.setItem("kui-sample-theme", "blue")
        })
        await start(t)
        t.eq(
          await html(t),
          { theme: "light", mode: "system", cls: "light", scheme: "light" },
          "어드민 열쇠 · 모르는 값을 따르지 않음"
        )
        t.eq(await t.$("@a-mode").textContent(), "system", "훅도 시스템")
        await t.$("@a-dark").click()
        t.eq(await stored(t, "admin-theme"), "dark", "어드민 열쇠는 그대로")
        t.eq(await stored(t), "dark", "이 앱 열쇠")
      },
    "UC-106-07 CSP 해시 — 머리 스크립트 글의 해시 · 열쇠가 다르면 해시도 다름":
      async (t) => {
        const res = await t.page.request.get(`${t.base}/parts/theme-mode`)
        const page = await res.text()
        const m = [...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
          .map((x) => x[1])
          .find((s) => s.includes(KEY) && s.includes("data-theme-mode"))
        t.ok(m, "머리 스크립트")
        const want = `sha256-${createHash("sha256").update(m).digest("base64")}`
        await start(t)
        await t.page.waitForFunction(
          () => document.querySelector('[data-testid="hash"]')?.textContent
        )
        t.eq(await t.$("@hash").textContent(), want, "앱의 해시 = 서버 HTML")
        t.ok(
          (await t.$("@hash-admin").textContent()) !== want,
          "어드민 열쇠의 해시는 다름"
        )
      },
    "UC-106-11 모드를 바꾸면 주소창 색 모두 · 레이아웃 변화 0": async (t) => {
      await start(t)
      const before = await t.rect("@probe")
      await t.$("@a-dark").click()
      t.eq(
        (await metas(t)).map((m) => m[1]),
        [DARK, DARK],
        "다크면 모두 다크 색"
      )
      await t.$("@a-light").click()
      t.eq(
        (await metas(t)).map((m) => m[1]),
        [LIGHT, LIGHT],
        "라이트면 모두 라이트 색"
      )
      await t.$("@a-system").click()
      t.eq(
        (await metas(t)).map((m) => m[1]),
        [LIGHT, DARK],
        "시스템이면 미디어대로"
      )
      t.eq(await t.rect("@probe"), before, "레이아웃")
    },
    "네 테마(웹 · 어드민 × 라이트 · 다크)의 data-theme · 바탕": async (t) => {
      await start(t)
      const bg = {}
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.evaluate(
            (th) => (document.documentElement.dataset.kuiTheme = th),
            theme
          )
          await t.$(`@a-${mode}`).click()
          t.eq((await html(t)).theme, mode, `${theme} ${mode}`)
          bg[`${theme}-${mode}`] = await t.page.evaluate(
            () => getComputedStyle(document.body).backgroundColor
          )
          t.eq(await isDarkBg(t), mode === "dark", `${theme} ${mode} 바탕`)
        }
      t.ok(bg["web-light"] !== bg["web-dark"], "웹 두 모드 다름")
      t.ok(bg["admin-light"] !== bg["admin-dark"], "어드민 두 모드 다름")
    },
  },
}
