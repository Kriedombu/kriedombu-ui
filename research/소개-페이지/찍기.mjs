#!/usr/bin/env node
// 소개 페이지 캡처 — 떠 있는 공개 빌드 서버(REVIEW_PUBLIC=1 pnpm review:start · 기본 http://localhost:3240)의 / 를 찍는다.
//   node research/소개-페이지/찍기.mjs [이름 접두사]
// 결과: research/소개-페이지/캡처/<접두사>-<너비>[-dark][-섹션].png · 콘솔 오류 · 가로 넘침을 함께 적는다
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

const BASE = process.env.KUI_BASE ?? "http://localhost:3240"
const OUT = path.join(import.meta.dirname, "캡처")
const tag = process.argv[2] ?? "home"
fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const notes = []
for (const [w, h] of [
  [1440, 900],
  [390, 844],
]) {
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      colorScheme: scheme,
      deviceScaleFactor: 1,
    })
    const page = await ctx.newPage()
    const errors = []
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
    page.on("pageerror", (e) => errors.push(String(e)))
    await page.goto(BASE + "/", { waitUntil: "load" })
    await page.waitForSelector("html[data-kui-hydrated]")
    // 기기 설정이 다크여도 처음은 라이트여야 한다
    const first = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    )
    if (scheme === "dark")
      await page.evaluate(() => {
        localStorage.setItem("kui-sample-theme", "dark")
      })
    if (scheme === "dark") {
      await page.reload({ waitUntil: "load" })
      await page.waitForSelector("html[data-kui-hydrated]")
    }
    await page.waitForTimeout(600)
    const name = `${tag}-${w}${scheme === "dark" ? "-dark" : ""}`
    await page.screenshot({ path: path.join(OUT, `${name}.png`) })
    if (scheme === "light" || w === 1440) {
      // 섹션마다 — 전체 한 장은 글이 너무 작아 판정할 수 없다
      const ids = await page.$$eval(".in-sec", (els) =>
        els.map((e) => e.getAttribute("aria-labelledby"))
      )
      for (const id of ids) {
        const el = page.locator(`section[aria-labelledby="${id}"]`)
        await el.scrollIntoViewIfNeeded()
        await page.waitForTimeout(1200)
        await el.screenshot({ path: path.join(OUT, `${name}-${id}.png`) })
      }
    }
    if (scheme === "light" && w === 1440) {
      // 인터랙션 — 파운데이션 묶음마다 둘째 토큰 · 컴포넌트 묶음마다
      const fd = page.locator('section[aria-labelledby="foundations"]')
      for (const tab of ["타이포그래피", "크기와 간격", "Radius"]) {
        await fd.getByRole("tab", { name: tab }).click()
        await page.waitForTimeout(400)
        await fd.screenshot({ path: path.join(OUT, `${name}-foundations-${tab}.png`) })
      }
      const st = page.locator('section[aria-labelledby="components"]')
      for (const tab of ["입력", "선택", "다이얼로그와 메뉴", "표", "알림과 상태"]) {
        await st.getByRole("tab", { name: tab }).click()
        await page.waitForTimeout(500)
        await st.screenshot({ path: path.join(OUT, `${name}-components-${tab}.png`) })
      }
      // 보기 설정 — 어드민 · 넉넉 · 둥글게
      const hero = page.locator(".in-hero")
      await hero.scrollIntoViewIfNeeded()
      await hero.getByRole("button", { name: "파랑" }).click()
      await hero.getByRole("radio", { name: "촘촘" }).click({ force: true }).catch(() => {})
      await page.waitForTimeout(500)
      await hero.screenshot({ path: path.join(OUT, `${name}-hero-파랑.png`) })
    }
    const overflow = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: innerWidth,
      mode: document.documentElement.getAttribute("data-theme"),
    }))
    notes.push({ name, first, ...overflow, errors })
    await ctx.close()
  }
}
await browser.close()
fs.writeFileSync(path.join(OUT, `${tag}-기록.json`), JSON.stringify(notes, null, 2))
for (const n of notes)
  console.log(
    n.name,
    `first=${n.first} mode=${n.mode}`,
    n.doc > n.win ? `가로 넘침 ${n.doc} > ${n.win}` : "넘침 없음",
    n.errors.length ? `오류 ${n.errors.length}: ${n.errors[0].slice(0, 200)}` : "오류 0"
  )
