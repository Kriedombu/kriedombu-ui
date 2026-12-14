// 시안 v2 검증 — 390 배치 · 키보드 · 검색 상호작용을 잰다(결정 211 · 수정 지시 「추가 검증」). 레포 루트에서:
//   node research/쇼케이스-설계/검증.mjs   → research/쇼케이스-설계/검증-결과.md (표) · 종료 코드는 기준을 어긴 수
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright"

const ROOT = path.resolve("research/쇼케이스-설계/시안")
const url = (f) => pathToFileURL(`${ROOT}/${f.split("?")[0]}`).href + (f.includes("?") ? "?" + f.split("?")[1] : "")
const browser = await chromium.launch()
const rows = []
const bad = []
const check = (what, ok, got) => {
  rows.push([what, ok ? "통과" : "어김", got])
  if (!ok) bad.push(what)
}
const open = async (f, w) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } })
  const page = await ctx.newPage()
  await page.goto(url(f), { waitUntil: "load" })
  await page.waitForFunction(() => window.__ready === true)
  await page.evaluate(() => document.fonts.ready)
  return { page, ctx }
}
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}${a.id ? "#" + a.id : ""} 「${(a.getAttribute("aria-label") ?? a.textContent ?? "").trim().slice(0, 24)}」` : "없음" })

// ── 390 배치 ───────────────────────────────────────
for (const f of ["home.html", "components.html", "button.html", "search.html?q=dialog"]) {
  const { page, ctx } = await open(f, 390)
  // 코드 블록을 모두 펼쳐 잰다
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)))
  const m = await page.evaluate(() => {
    const vis = (s) => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0 }
    const main = document.querySelector("main")
    const pres = [...document.querySelectorAll("pre")].filter((p) => p.getBoundingClientRect().width > 0)
    const cards = [...document.querySelectorAll(".cards")][0]
    const cols = cards ? new Set([...cards.children].map((c) => Math.round(c.getBoundingClientRect().left))).size : 0
    const h1 = document.querySelector("h1")
    const head = [...document.querySelectorAll(".hd button, .hd a")].filter((e) => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0).map((e) => e.getAttribute("aria-label") ?? e.textContent.trim().slice(0, 12))
    return {
      over: document.documentElement.scrollWidth - innerWidth,
      side: vis(".docs .side"),
      tocM: vis(".toc-m"),
      toc: vis(".toc"),
      padL: Math.round((main.querySelector("h1") ?? main).getBoundingClientRect().left),
      preScroll: pres.filter((p) => p.scrollWidth > p.clientWidth + 1).length,
      preOut: pres.filter((p) => p.getBoundingClientRect().right > innerWidth + 0.5).length,
      pres: pres.length,
      cols,
      h1: h1 ? getComputedStyle(h1).fontSize : "",
      head,
    }
  })
  check(`390 ${f} — 문서 가로 넘침 0`, m.over <= 0, `${m.over}px`)
  check(`390 ${f} — 본문 왼쪽 여백 16–24`, m.padL >= 16 && m.padL <= 24, `${m.padL}px`)
  if (m.pres) check(`390 ${f} — 코드 블록이 화면 밖으로 나가지 않음(블록 안 가로 스크롤)`, m.preOut === 0, `블록 ${m.pres} · 안에서 스크롤 ${m.preScroll} · 밖으로 ${m.preOut}`)
  if (f !== "home.html") check(`390 ${f} — 왼쪽 탐색은 숨기고 메뉴 드로어로`, !m.side, m.side ? "보임" : "숨김")
  if (f === "button.html") check(`390 ${f} — 목차는 본문 위 「이 페이지」 접힘`, m.tocM && !m.toc, `접힘 ${m.tocM} · 오른쪽 목차 ${m.toc}`)
  if (f === "components.html") check(`390 ${f} — 카드 한 열(그림 왼쪽 · 글 오른쪽)`, m.cols === 1, `${m.cols}열`)
  rows.push([`390 ${f} — 헤더에 보이는 것`, "기록", m.head.join(" · ")])
  rows.push([`390 ${f} — h1 글 크기`, "기록", m.h1])
  await ctx.close()
}

// ── 390 상호작용 ───────────────────────────────────
{
  const { page, ctx } = await open("button.html", 390)
  await page.click("#menu-btn")
  check("390 메뉴 — 누르면 드로어가 열림", await page.isVisible("#drawer"), String(await page.isVisible("#drawer")))
  check("390 메뉴 — 드로어에 보기 설정 조작(테마 · 밀도 · Radius)", (await page.locator("#drawer .opt").count()) === 3, `${await page.locator("#drawer .opt").count()}개`)
  await page.focus("#drawer a")
  await page.keyboard.press("Escape")
  check("390 메뉴 — Esc로 닫히고 메뉴 버튼으로 포커스", !(await page.isVisible("#drawer")) && (await active(page)).includes("#menu-btn"), await active(page))
  await page.click("#q-open")
  check("390 검색 — 돋보기를 누르면 헤더가 검색 줄 · 입력에 포커스", (await page.evaluate(() => document.querySelector("#hd").classList.contains("searching"))) && (await active(page)).includes("#q"), await active(page))
  await page.keyboard.type("dial")
  const n = await page.locator("#q-list [role=option]").count()
  const box = await page.locator("#q-drop").boundingBox()
  check("390 검색 — 결과가 화면 너비 전체로 펼쳐짐", n > 0 && box && box.width >= 389, `결과 ${n} · 너비 ${box?.width}`)
  await page.keyboard.press("Escape")
  await page.keyboard.press("Escape")
  check("390 검색 — Esc 두 번으로 결과 → 검색 줄을 닫고 돋보기로 포커스", (await active(page)).includes("#q-open"), await active(page))
  await ctx.close()
}

// ── 1440 키보드 ────────────────────────────────────
{
  const { page, ctx } = await open("button.html", 1440)
  const order = []
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press("Tab")
    order.push(await active(page))
  }
  rows.push(["1440 Tab 순서(처음 9)", "기록", order.join(" → ")])
  check("1440 Tab — 첫 Tab은 「본문 바로가기」", order[0].includes("본문 바로가기"), order[0])
  check("1440 Tab — 검색 · 설정 · 모드가 주 메뉴 뒤에 옴", order.findIndex((x) => x.includes("#q")) > order.findIndex((x) => x.includes("가이드라인")), order.slice(0, 9).join(" → "))
  // 설정 메뉴
  await page.focus("#set-btn")
  await page.keyboard.press("Enter")
  const inPop = await page.evaluate(() => !!document.activeElement?.closest("#set-pop"))
  check("1440 설정 — Enter로 열면 포커스가 메뉴 안으로", (await page.isVisible("#set-pop")) && inPop, await active(page))
  await page.keyboard.press("Escape")
  check("1440 설정 — Esc로 닫히고 설정 버튼으로 포커스", !(await page.isVisible("#set-pop")) && (await active(page)).includes("#set-btn"), await active(page))
  // 모드 토글
  await page.click("#mode")
  check("1440 모드 — 달 버튼이 문서 전체를 다크로 · 이름이 「라이트 모드로 변경」", (await page.evaluate(() => document.body.dataset.theme)) === "dark" && (await page.getAttribute("#mode", "aria-label")) === "라이트 모드로 변경", await page.getAttribute("#mode", "aria-label"))
  await page.click("#mode")
  // 검색 — 「/」 · 화살표 · Esc · Enter · ⌘K
  await page.click("main h1")
  await page.keyboard.press("/")
  check("1440 검색 — 「/」로 검색 입력에 포커스", (await active(page)).includes("#q"), await active(page))
  await page.keyboard.type("dial")
  check("1440 검색 — 입력 중 결과 목록(combobox aria-expanded)", (await page.getAttribute("#q", "aria-expanded")) === "true" && (await page.locator("#q-list [role=option]").count()) > 0, `${await page.locator("#q-list [role=option]").count()}건`)
  await page.keyboard.press("ArrowDown")
  check("1440 검색 — ↓로 첫 결과를 고름(aria-activedescendant)", (await page.getAttribute("#q", "aria-activedescendant")) === "q-o0" && (await page.getAttribute("#q-o0", "aria-selected")) === "true", String(await page.getAttribute("#q", "aria-activedescendant")))
  await page.keyboard.press("Escape")
  check("1440 검색 — Esc로 결과를 닫고 입력에 포커스 유지", !(await page.isVisible("#q-drop")) && (await active(page)).includes("#q"), await active(page))
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await page.waitForTimeout(100) // 같은 문서 안 해시 이동 한 틱(이유: 시안 검증 — 테스트 아님)
  check("1440 검색 — 고른 뒤 Enter로 그 문서로 감", page.url().includes("#/components/confirm-dialog"), page.url().split("#")[1] ?? "")
  await page.click("main h1")
  await page.keyboard.press("Meta+K")
  check("1440 검색 — ⌘K로 검색 입력에 포커스", (await active(page)).includes("#q"), await active(page))
  await page.fill("#q", "zzqx")
  check("1440 검색 — 결과 없음 안내", (await page.locator("#q-drop .none").count()) === 1, (await page.locator("#q-drop .none").textContent())?.trim() ?? "")
  await ctx.close()
}
// 결과 페이지 — 종류 칩 · 별칭 · 결과 없음
{
  const { page, ctx } = await open("search.html?q=modal", 1440)
  const why = await page.locator(".res .why").count()
  check("결과 페이지 — 별칭(HeroUI Modal)으로 찾은 줄에 「별칭 일치」", why > 0, `${why}줄`)
  await ctx.close()
  const r2 = await open("search.html?q=dialog", 1440)
  const before = await r2.page.locator(".res li").count()
  const chips = await r2.page.locator("#sr-chips .chip").allTextContents()
  if (chips.length > 2) {
    await r2.page.locator("#sr-chips .chip").nth(2).click()
    const after = await r2.page.locator(".res li").count()
    check("결과 페이지 — 종류 칩으로 좁힘", after < before && after > 0, `${chips.join(" / ")} · ${before} → ${after}`)
  } else rows.push(["결과 페이지 — 종류 칩", "기록", chips.join(" / ")])
  await r2.ctx.close()
  const r3 = await open("search.html?q=zzqx", 1440)
  check("결과 페이지 — 결과 없음 화면", await r3.page.isVisible("#sr-empty"), String(await r3.page.isVisible("#sr-empty")))
  await r3.ctx.close()
}

await browser.close()
const md = `# 시안 v2 검증 결과\n\n\`node research/쇼케이스-설계/검증.mjs\`가 만든 표입니다(손으로 고치지 않음). 어김 ${bad.length}건.\n\n| 항목 | 판정 | 잰 값 |\n| --- | --- | --- |\n${rows.map((r) => `| ${r.map((c) => String(c).replace(/\|/g, "\\|")).join(" | ")} |`).join("\n")}\n`
fs.writeFileSync("research/쇼케이스-설계/검증-결과.md", md)
console.log(`검증 ${rows.length}줄 · 어김 ${bad.length}`)
for (const b of bad) console.log("  어김: " + b)
process.exit(bad.length)
