#!/usr/bin/env node
// 소개 페이지 검증 — 떠 있는 공개 빌드 서버(REVIEW_PUBLIC=1 pnpm review:start)의 / 에서 링크 · 인터랙션 · 접근성(axe WCAG 2.2 AA)을 확인한다.
//   node research/소개-페이지/검증.mjs   → 줄마다 통과/실패 · 종료 코드 0/1 · 결과 research/소개-페이지/캡처/검증-결과.json
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

import { axeViolations } from "../../tests/axe.mjs"

const BASE = process.env.KUI_BASE ?? "http://localhost:3240"
const rows = []
const check = (name, ok, note = "") => {
  rows.push({ name, ok: Boolean(ok), note })
  console.log(ok ? "통과" : "실패", name, note)
}
const browser = await chromium.launch()

for (const [w, h] of [
  [1440, 900],
  [390, 844],
]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: "dark" })
  const page = await ctx.newPage()
  const errors = []
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  page.on("pageerror", (e) => errors.push(String(e)))
  await page.goto(BASE + "/")
  await page.waitForSelector("html[data-kui-hydrated]")
  const T = `[${w}]`
  check(`${T} 처음은 라이트(기기 설정 다크)`, (await page.getAttribute("html", "data-theme")) === "light")
  check(`${T} h1 하나`, (await page.locator("h1").count()) === 1)
  check(`${T} 가로 넘침 없음`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

  // 보기 설정 — 테마 · 밀도 · radius · 모드가 실물을 바꾼다
  const hero = page.locator(".in-hero")
  const save = hero.locator(".in-board-grid").getByRole("button", { name: "저장", exact: true }).first()
  const look = () => save.evaluate((el) => { const c = getComputedStyle(el); return { bg: c.backgroundColor, h: el.getBoundingClientRect().height, r: c.borderTopLeftRadius } })
  const a = await look()
  await hero.getByRole("button", { name: "파랑" }).click()
  await page.waitForTimeout(500) // 버튼 바탕의 옮김(transition)이 끝난 뒤 읽는다
  const b = await look()
  check(`${T} 테마를 바꾸면 버튼 색이 바뀜`, a.bg !== b.bg, `${a.bg} → ${b.bg}`)
  // 테마는 페이지 전체 — 첫 화면의 GitHub 버튼 · 파운데이션 실물 · 구현의 결과 상자가 같은 색
  const bgOf = (loc) => loc.evaluate((el) => getComputedStyle(el).backgroundColor)
  const gh = await bgOf(hero.getByRole("link", { name: /GitHub 저장소/ }))
  const fdSave = await bgOf(page.locator(".in-fd-live").getByRole("button", { name: "저장" }))
  const liveSave = await bgOf(page.locator(".in-pair-live").getByRole("button", { name: "저장" }).first())
  check(`${T} 테마가 페이지 전체에 닿음(GitHub 버튼 · 파운데이션 · 구현)`, gh === b.bg && fdSave === b.bg && liveSave === b.bg, `${gh} ${fdSave} ${liveSave}`)
  await hero.getByRole("radio", { name: "넉넉" }).click({ force: true })
  const c = await look()
  check(`${T} 밀도를 바꾸면 버튼 높이가 바뀜`, c.h > b.h, `${b.h} → ${c.h}`)
  await hero.getByRole("radio", { name: "둥글게" }).click({ force: true })
  const d = await look()
  check(`${T} radius를 바꾸면 radius가 바뀜`, d.r !== c.r, `${c.r} → ${d.r}`)
  await hero.getByRole("radio", { name: "다크", exact: true }).click({ force: true })
  check(`${T} 모드 — 다크`, (await page.getAttribute("html", "data-theme")) === "dark")
  await hero.getByRole("radio", { name: "라이트", exact: true }).click({ force: true })
  check(`${T} 모드 — 라이트로 되돌림`, (await page.getAttribute("html", "data-theme")) === "light")
  // 판의 표 — 행 선택이 선택 수를 바꾼다
  await hero.getByRole("checkbox", { name: /3분기 운영 보고서/ }).click({ force: true })
  check(`${T} 표 행 선택 → 2개 선택됨`, await hero.getByText("2개 선택됨").isVisible())

  // 파운데이션 — 토큰마다 닿는 자리
  const fd = page.locator('section[aria-labelledby="foundations"]')
  await fd.scrollIntoViewIfNeeded()
  const live = fd.locator(".in-fd-live")
  for (const tab of ["색 역할", "타이포그래피", "크기와 간격", "Radius"]) {
    await fd.getByRole("tab", { name: tab }).click()
    const names = await fd.locator(".in-ledger-n").allTextContents()
    const dead = []
    for (const n of names) {
      const row = fd.locator(".in-ledger-row", { hasText: new RegExp(`^${n}`) }).first()
      if ((await row.getAttribute("aria-pressed")) !== "true") await row.click()
      if ((await live.locator(".in-fd-box").count()) === 0) dead.push(n)
    }
    check(`${T} 파운데이션 「${tab}」 토큰 ${names.length}개 모두 닿는 자리 표시`, dead.length === 0, dead.join(" "))
  }
  const blank = await fd.locator(".in-ledger-v").evaluateAll((els) => els.filter((e) => !e.textContent.trim()).length)
  check(`${T} 토큰 값 칸 빈 곳 0`, blank === 0)

  // 컴포넌트 무대 — 묶음 탭 · 다이얼로그 · 메뉴 · 토스트
  const st = page.locator('section[aria-labelledby="components"]')
  await st.scrollIntoViewIfNeeded()
  for (const tab of ["입력", "선택", "표", "알림과 상태", "다이얼로그와 메뉴"]) {
    await st.getByRole("tab", { name: tab }).click()
    check(`${T} 컴포넌트 탭 「${tab}」`, (await st.locator(".in-line").count()) > 0)
  }
  await st.getByRole("button", { name: "문서 삭제" }).click()
  const dlg = page.getByRole("alertdialog").or(page.getByRole("dialog"))
  check(`${T} 확인 다이얼로그 열림`, await dlg.first().isVisible())
  // 확인 다이얼로그는 Esc로 닫히지 않는다(되돌릴 수 없는 일을 묻는 창) — 「닫기」로 닫는다
  await dlg.first().getByRole("button", { name: "닫기" }).click()
  await dlg.first().waitFor({ state: "hidden" })
  await st.getByRole("button", { name: "이름 변경" }).click()
  check(`${T} 폼 다이얼로그 열림`, await page.getByRole("dialog").first().isVisible())
  await page.keyboard.press("Escape")
  await page.getByRole("dialog").first().waitFor({ state: "hidden" })
  await st.getByRole("button", { name: "문서 메뉴" }).click()
  check(`${T} 메뉴 열림`, await page.getByRole("menuitem", { name: "복제" }).isVisible())
  await page.keyboard.press("Escape")
  await st.getByRole("button", { name: "저장 알림 띄우기" }).click()
  check(`${T} 토스트 뜸`, await page.getByText("보고서를 저장했습니다").first().isVisible())

  // 테마와 밀도 — 잰 값
  const th = page.locator('section[aria-labelledby="themes"]')
  await th.scrollIntoViewIfNeeded()
  const meas = await th.locator(".in-meas dd").allTextContents()
  check(`${T} 잰 값이 모두 채워짐`, meas.length >= 13 && meas.every((v) => /px$/.test(v)), meas.join(" "))

  // 패턴 — 예제 페이지 일곱이 뜬다
  const pt = page.locator('section[aria-labelledby="patterns"]')
  await pt.scrollIntoViewIfNeeded()
  const tabs = await pt.getByRole("tab").allTextContents()
  const bad = []
  for (const t of tabs) {
    await pt.getByRole("tab", { name: t, exact: true }).click()
    const f = pt.frameLocator("iframe")
    try { await f.locator("h1").first().waitFor({ timeout: 20000 }) } catch { bad.push(t) }
  }
  check(`${T} 예제 페이지 ${tabs.length}개가 템플릿 안에 뜸`, bad.length === 0, bad.join(" "))
  await pt.getByRole("radio", { name: /좁게/ }).click({ force: true })
  const fw = await pt.locator("iframe").evaluate((el) => el.getBoundingClientRect().width)
  check(`${T} 너비 「좁게」 → 템플릿 390 이하`, fw <= 390, String(fw))

  // 구현 — 코드 옆 결과가 동작
  const im = page.locator('section[aria-labelledby="implementation"]')
  await im.scrollIntoViewIfNeeded()
  await im.getByRole("textbox", { name: /상호/ }).fill("한빛상사")
  await im.getByRole("button", { name: "저장" }).first().click()
  check(`${T} Quick start 폼 제출 → 토스트`, await page.getByText("거래처를 저장했습니다").first().isVisible())

  // 섹션 바로가기
  await page.locator(".in-nav").getByRole("link", { name: "저장소" }).click()
  await page.waitForTimeout(900)
  check(`${T} 섹션 바로가기 → #repository`, (await page.evaluate(() => location.hash)) === "#repository")

  // 링크 — 안쪽은 200, 바깥은 열리는지
  if (w === 1440) {
    const hrefs = [...new Set(await page.locator(".in a[href]").evaluateAll((els) => els.map((e) => e.href)))]
    const broken = []
    const limited = []
    for (const href of hrefs) {
      if (href.includes("#") && href.startsWith(BASE + "/#")) continue
      const res = await ctx.request.get(href, { maxRedirects: 5 }).catch(() => null)
      // 429는 GitHub의 요청 수 제한 — 깨진 링크가 아니라 「확인 못 함」으로 따로 적는다
      if (res?.status() === 429) limited.push(href)
      else if (!res || res.status() >= 400) broken.push(`${href} ${res?.status() ?? "응답 없음"}`)
    }
    check(`${T} 링크 ${hrefs.length}개 — 깨진 것 0`, broken.length === 0, broken.join(" | ") + (limited.length ? ` 확인 못 함(429) ${limited.join(" ")}` : ""))
  }

  // 접근성 — 라이트 · 다크
  await page.keyboard.press("Escape")
  await page.evaluate(() => scrollTo(0, 0))
  for (const mode of ["light", "dark"]) {
    await page.evaluate((m) => localStorage.setItem("kui-sample-theme", m), mode)
    await page.reload()
    await page.waitForSelector("html[data-kui-hydrated]")
    const v = await axeViolations(page, { root: ".in" })
    check(`${T} axe WCAG 2.2 AA 위반 0(${mode})`, v.length === 0, v.map((x) => `${x.id}×${x.n} ${x.nodes[0]?.target}`).join(" | "))
  }
  check(`${T} 콘솔 오류 0`, errors.length === 0, errors.slice(0, 2).join(" | ").slice(0, 300))
  await ctx.close()
}
await browser.close()
fs.writeFileSync(path.join(import.meta.dirname, "캡처", "검증-결과.json"), JSON.stringify(rows, null, 2))
const failed = rows.filter((r) => !r.ok)
console.log(`\n${rows.length}건 가운데 실패 ${failed.length}건`)
process.exit(failed.length ? 1 : 0)
