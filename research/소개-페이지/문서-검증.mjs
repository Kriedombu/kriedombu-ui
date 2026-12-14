#!/usr/bin/env node
// 문서 사이트 검증 — 떠 있는 공개 빌드 서버(REVIEW_PUBLIC=1 pnpm review:start)에서 헤더로 가는 모든 문서 페이지를 연다.
//   페이지마다: 본문이 비지 않음 · h1 하나 · 가로 넘침 없음(1440 · 390) · 목차 앵커가 있음 · 콘솔 오류 0 · axe WCAG 2.2 AA(라이트 · 다크)
//   전체: 안쪽 링크가 모두 열리고 앵커가 있음 · 미리보기 설정이 사이트 전체에 닿음 · 검색이 찾음
//   node research/소개-페이지/문서-검증.mjs [--shots]  → 종료 코드 0/1 · 결과 research/소개-페이지/캡처/문서-검증-결과.json
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

import { axeViolations } from "../../tests/axe.mjs"

const BASE = process.env.KUI_BASE ?? "http://localhost:3240"
const SHOTS = process.argv.includes("--shots")
// --quick: 페이지마다의 axe · 390 · 캡처를 건너뛰고 링크 · 설정 · 검색만(그 부분만 고친 뒤 다시 잴 때)
const QUICK = process.argv.includes("--quick")
const OUT = path.join(import.meta.dirname, "캡처")
fs.mkdirSync(OUT, { recursive: true })
const rows = []
const check = (name, ok, note = "") => {
  rows.push({ name, ok: Boolean(ok), note })
  if (!ok) console.log("실패", name, note)
}

const PAGES = [
  ...["", "/install", "/theming", "/checks", "/ai-agents", "/support"].map((s) => "/get-started" + s),
  ...["", "/typography", "/spacing", "/radius", "/density", "/motion"].map((s) => "/foundations" + s),
  ...["", "/card-grid", "/columns", "/compound", "/forms", "/lists", "/filters", "/empty-states", "/errors", "/lint"].map((s) => "/patterns" + s),
  "/templates",
  ...["site-frame", "admin-frame", "plain-frame", "list-page", "detail-page", "form-page", "overview-page", "list-detail-page", "document-page", "focus-page"].map((s) => "/templates/" + s),
  ...["", "/principles", "/standards", "/writing", "/contributing"].map((s) => "/guidelines" + s),
]

const browser = await chromium.launch()
const links = new Map() // 주소 → 그 링크가 있던 페이지

for (const [w, h] of QUICK
  ? [[1440, 900]]
  : [
      [1440, 900],
      [390, 844],
    ]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  const page = await ctx.newPage()
  const errors = []
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  page.on("pageerror", (e) => errors.push(String(e)))
  for (const url of PAGES) {
    const T = `[${w}] ${url}`
    errors.length = 0
    const res = await page.goto(BASE + url)
    await page.waitForSelector("html[data-kui-hydrated]")
    check(`${T} 200`, res.status() === 200, String(res.status()))
    const len = await page.locator(".sc-main").evaluate((el) => el.innerText.replace(/\s/g, "").length)
    check(`${T} 본문 있음`, len >= 150, `${len}자`)
    check(`${T} h1 하나`, (await page.locator("h1").count()) === 1)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    check(`${T} 가로 넘침 없음`, over <= 0, `${over}px`)
    if (w === 1440) {
      const missing = await page.evaluate(() =>
        [...document.querySelectorAll(".sc-toc a[href^='#']")]
          .map((a) => a.getAttribute("href").slice(1))
          .filter((id) => !document.getElementById(decodeURIComponent(id)))
      )
      check(`${T} 목차 앵커 있음`, missing.length === 0, missing.join(" "))
      const dup = await page.evaluate(() => {
        const ids = [...document.querySelectorAll(".sc-main [id]")].map((e) => e.id).filter((i) => !/^(react-aria|_r_|«)/.test(i) && !i.includes(":"))
        return ids.filter((x, i) => ids.indexOf(x) !== i)
      })
      check(`${T} id 겹침 없음`, dup.length === 0, dup.join(" "))
      for (const href of await page.evaluate(() =>
        [...document.querySelectorAll(".sc-main a[href]")]
          // 예제 상자 안의 링크는 데모 내용(가짜 주소)이라 뺀다
          .filter((a) => !a.closest(".sc-ex-pv, .sc-axis"))
          .map((a) => a.getAttribute("href"))
      )) {
        if (href.startsWith("/") || href.startsWith("#")) {
          const full = href.startsWith("#") ? url + href : href
          if (!links.has(full)) links.set(full, url)
        }
      }
      for (const mode of QUICK ? [] : ["light", "dark"]) {
        await page.evaluate((m) => {
          localStorage.setItem("kui-sample-theme", m)
        }, mode)
        await page.reload()
        await page.waitForSelector("html[data-kui-hydrated]")
        const v = await axeViolations(page, { root: ".sc-main" })
        check(`${T} axe 위반 0(${mode})`, v.length === 0, v.map((x) => `${x.id}×${x.n} ${x.nodes[0]?.target}`).join(" | "))
      }
      await page.evaluate(() => localStorage.setItem("kui-sample-theme", "light"))
    }
    check(`${T} 콘솔 오류 0`, errors.length === 0, errors.slice(0, 2).join(" | "))
    if (SHOTS) await page.screenshot({ path: path.join(OUT, `doc-${w}${url.replace(/\//g, "_")}.png`), fullPage: true })
  }
  await ctx.close()
}

// 안쪽 링크 — 페이지가 열리고(200) 앵커가 그 페이지에 있다
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const byPage = new Map()
  for (const [full, from] of links) {
    const [p, hash = ""] = full.split("#")
    if (!byPage.has(p)) byPage.set(p, [])
    byPage.get(p).push([hash, from])
  }
  let bad = 0
  for (const [p, hashes] of byPage) {
    const res = await page.goto(BASE + p)
    if (res.status() !== 200) {
      bad++
      check(`링크 ${p}`, false, `${res.status()} ← ${hashes[0][1]}`)
      continue
    }
    for (const [hash, from] of hashes) {
      if (!hash) continue
      const ok = await page.evaluate((id) => Boolean(document.getElementById(decodeURIComponent(id))), hash)
      if (!ok) {
        bad++
        check(`링크 ${p}#${hash}`, false, `앵커 없음 ← ${from}`)
      }
    }
  }
  check(`안쪽 링크 ${links.size}개 모두 열림 · 앵커 있음`, bad === 0)

  // 미리보기 설정 — 헤더에서 고른 테마가 문서 예제 상자 · 다른 페이지 · 소개 페이지에 닿는다
  await page.goto(BASE + "/patterns")
  await page.waitForSelector("html[data-kui-hydrated]")
  // 예제 상자 안에서 주 버튼 색 역할(--action)의 값
  const action = () => page.locator(".sc-ex-pv").first().evaluate((el) => getComputedStyle(el).getPropertyValue("--action").trim())
  const bg = () => page.locator(".sc-ex-pv").getByRole("button", { name: "주문하기" }).evaluate((el) => getComputedStyle(el).backgroundColor)
  const before = await bg()
  const beforeVar = await action()
  await page.getByRole("button", { name: "미리보기 설정" }).click()
  await page.getByRole("link", { name: "파랑" }).click()
  await page.waitForTimeout(600)
  const after = await bg()
  const afterVar = await action()
  check("헤더 설정의 테마가 예제 상자를 바꿈", before !== after && beforeVar !== afterVar, `${before} → ${after}`)
  check("설정 값이 주소에 남지 않음", !page.url().includes("theme="), page.url())
  await page.goto(BASE + "/components/button")
  await page.waitForSelector("html[data-kui-hydrated]")
  await page.waitForTimeout(300)
  check("다른 페이지로 옮겨도 같은 테마", (await action()) === afterVar, `${await action()} / ${afterVar}`)
  await page.goto(BASE + "/")
  await page.waitForSelector("html[data-kui-hydrated]")
  await page.waitForTimeout(300)
  const home = await page.locator(".in-hero").getByRole("link", { name: /GitHub/ }).first().evaluate((el) => getComputedStyle(el).backgroundColor)
  check("소개 페이지도 같은 테마", home === after, `${home} / ${after}`)
  await page.locator(".in-hero").getByRole("button", { name: "크리돔부", exact: true }).click()
  await page.goto(BASE + "/patterns")
  await page.waitForSelector("html[data-kui-hydrated]")
  await page.waitForTimeout(300)
  check("소개 페이지에서 되돌리면 문서도 되돌아감", (await bg()) === before, `${await bg()} / ${before}`)

  // 검색
  const count = async (q) => {
    await page.goto(BASE + "/search?q=" + encodeURIComponent(q))
    await page.waitForSelector("html[data-kui-hydrated]")
    return page.locator(".sc-hit").count()
  }
  check("검색 「버튼」 결과 있음", (await count("버튼")) > 0)
  check("검색 「dialog」 결과 있음", (await count("dialog")) > 0)
  check("검색 별칭 「modal」 결과 있음", (await count("modal")) > 0, await page.locator(".sc-hit-by").first().innerText().catch(() => ""))
  check("검색 「밀도」 문서 절을 찾음", (await count("밀도")) > 0)
  check("검색 없는 낱말은 빈 상태", (await count("zzqx")) === 0 && (await page.getByText("와 맞는 문서가 없습니다").count()) === 1)
  // 헤더 검색 입력 → 결과 페이지
  await page.goto(BASE + "/get-started")
  await page.waitForSelector("html[data-kui-hydrated]")
  await page.getByRole("searchbox", { name: "문서 검색" }).fill("tabs")
  await page.keyboard.press("Enter")
  await page.waitForURL(/\/search\?q=tabs/)
  check("헤더 검색에서 결과 페이지로", (await page.locator(".sc-hit").count()) > 0)
  await page.locator(".sc-hit").first().click()
  await page.waitForURL(/\/components\/tabs/)
  check("결과 줄을 누르면 그 문서로", true)
  await ctx.close()
}

await browser.close()
const fail = rows.filter((r) => !r.ok)
fs.writeFileSync(path.join(OUT, "문서-검증-결과.json"), JSON.stringify(rows, null, 1))
console.log(`\n검사 ${rows.length}건 · 실패 ${fail.length}건`)
process.exit(fail.length ? 1 : 0)
