// 브라우저 점검 목록의 부품 몫 셋(팩토리 수주-워크플로 「브라우저 점검 목록」 4 · 12 · 14 — docs/점검-표.md에서 이 검사를 가리키는 칸)
//   부품 페이지(/parts/<slug>)과 견본 화면 · 틀(대장의 처음 주소)마다 — 결정 96 「브라우저 점검 17은 모두 표에」 · 레포 CLAUDE.md 「부품 품질 항목만」
//   ④ 새 탭(⌘ · Ctrl 누름): 본문의 같은 사이트 링크(a[href] — 같은 페이지 안의 해시 링크 포함 · 「#」 하나 · 내려받기 · target · mailto · tel 아님) 앞의 셋을 플랫폼 글쇠로 누르면
//      새 페이지가 열리고 지금 페이지의 주소는 그대로(원문 「링크가 아니라 안 열림 · 원래 탭이 옮겨 감」 · 「헤드리스는 플랫폼 키로」)
//   ⑫ 확대 200%: 640 × 450 CSS px(1280 화면의 200%)에서 가로 넘침 0(넘김 칸 [data-scroll-x] 안은 뺌 — check:common ②와 같은 식)
//   ⑫ 글자만 200%: 파이어폭스 최소 글자 크기 28px(촘촘 본문 14px의 200% — 글만 커지고 상자 · 폭은 그대로)로 1280에서 가로 넘침 0.
//      헤드리스 파이어폭스는 글자 배율(ui.textScaleFactor · font.size.systemFontScale)을 받지 않아(2026-11-28 실측 — 20px 글 높이 24 그대로)
//      최소 글자 크기(font.minimum-size.*)로 갈음한다. 걸렸는지 먼저 잰다 — 10px 시험 글의 높이가 28 미만이면 잰 것이 없으므로 실패
//   ⑭ 자바스크립트 끔: 서버가 그린 HTML만으로 — 응답 200대 · 부품 페이지는 견본 절([data-demo])마다 글이나 그림 · 칸이 있고, 견본 화면은 main에 글이 있다
//      (원문 「내용 없음」 — 하이드레이션 전에 누르기 · 입력은 부품마다의 시험 「붙기 전」 줄이 잰다)
//   C-027 ① 칸 밖으로 넘친 내용(이월 C-027 「높이가 정해진 칸의 안쪽 요소가 넘거나 잘림」 — 모든 경로 × 360 · 768 · 1280, 여기서는 320도):
//      누르는 칸(단추 · 탭 · 스위치 · 라디오 · 체크 · 칩)과 배지 · 꼬리표마다 안쪽 글 · 요소의 상자가 칸 밖으로 1px 넘게 나가면 실패.
//      말줄임(text-overflow: ellipsis · line-clamp)을 건 칸 · 절대 위치 요소 · 읽기 전용 숨은 글은 뺀다. ②(두 줄 꺾임) · ③(세로 가운데 1px)은 check:common ③
// 사용: pnpm build:review 뒤 `pnpm check:browser-items` · 좁히기 PARTS · SCREENS(scripts/lib/paths.mjs) · ITEMS=4,12,14,27 · BROWSER_PART=k/n(페이지 목록을 n몫으로)
//   동시 수는 하나(페이지를 차례로 연다 — 결정 93 · 94). 서버는 scripts/lib/server.mjs가 빈 포트에 띄우고 끈다
import { chromium, firefox } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { parts, screens, share } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"
import {
  NEW_TAB_TIMEOUT,
  WAIT_MS,
  launchOpts,
  openReady,
  setViewport,
} from "../tests/lib.mjs"

const ITEMS = (process.env.ITEMS ?? "4,12,14,27").split(",").filter(Boolean)
const PAGES = share(
  [
    ...parts().map((p) => ({
      slug: p.slug,
      path: `/parts/${p.slug}`,
      part: true,
    })),
    ...screens().map((s) => ({ slug: s.slug, path: s.path, part: false })),
  ],
  "BROWSER_PART"
)
const unknown = ITEMS.filter((i) => !["4", "12", "14", "27"].includes(i))
if (unknown.length || !PAGES.length) {
  console.error(
    `점검 목록 부품 몫 실패 — 잴 것이 없다(ITEMS ${unknown.join(" · ") || "-"} · 페이지 ${PAGES.length})`
  )
  process.exit(1)
}

const failures = []
const counts = { 4: 0, "4-none": 0, "12a": 0, "12b": 0, 14: 0, 27: 0 }
const LINKS = 3
// 시간 제한 단위 = 한 페이지의 한 항목(④ · ⑫ 확대 · ⑭ · C-027 ① · ⑫ 글자만). 상한 = 120초 — 2026-12-01 잰 가장 긴 단위 3.7초(button ⑫ 글자만)의 약 32배. ④는 링크 셋 × (새 페이지 4초 + 누름 3초)까지 기다리므로 그것(약 22초)의 다섯 배 · LINE_TIMEOUT_MS로 덮음
const LIMIT = unitLimit(120_000)
/** 단위 하나(scripts/lib/line-timeout.mjs) — 멈추거나 던지면 그 단위 이름으로 실패 한 줄 */
const unit = (name, fn) =>
  runUnit(name, LIMIT, fn).catch((e) => failures.push(failLine(name, e)))

/** 문서 가로 넘침과 넘친 것의 이름(check:common ②와 같은 식) */
const overflow = (page) =>
  page.evaluate(() => {
    const over =
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
    let who = ""
    if (over > 0)
      for (const el of document.querySelectorAll("main *"))
        if (
          el.getBoundingClientRect().right >
            document.documentElement.clientWidth + 0.5 &&
          !el.closest("[data-scroll-x]")
        ) {
          who =
            `${el.tagName.toLowerCase()} ${el.closest("[data-slot]")?.dataset.slot ?? ""}`.slice(
              0,
              80
            )
          break
        }
    return { over, who }
  })

const open = async (page, base, p) => {
  const res = await openReady(page, base + p.path)
  if (!res || res.status() >= 400) {
    failures.push(`${p.slug} — 응답 ${res?.status()}`)
    return false
  }
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  return true
}

const server = await startServer("BROWSER_ITEMS_PORT")
try {
  if (["4", "12", "14", "27"].some((i) => ITEMS.includes(i))) {
    const browser = await chromium.launch(launchOpts("chromium"))
    try {
      for (const p of PAGES) {
        // ④ 새 탭
        if (ITEMS.includes("4"))
          await unit(`${p.slug} ④ 새 탭`, async (own) => {
            const ctx = own(
              await browser.newContext({
                viewport: { width: 1280, height: 900 },
                locale: "ko-KR",
              })
            )
            const page = await ctx.newPage()
            if (await open(page, server.base, p)) {
              const hrefs = await page.evaluate((n) => {
                const out = []
                for (const a of document.querySelectorAll("main a[href]")) {
                  const h = a.getAttribute("href") ?? ""
                  const r = a.getBoundingClientRect()
                  if (
                    h === "#" ||
                    /^(mailto|tel|data|blob|javascript):/.test(h) ||
                    a.hasAttribute("download") ||
                    (a.getAttribute("target") ?? "_self") !== "_self" ||
                    a.closest("[inert], [aria-hidden='true']") ||
                    !r.width ||
                    !r.height ||
                    // 닫힌 <details> 안은 상자가 있어도 그려지지 않는다(content-visibility: hidden) — 사람이 못 누르는 링크는 재지 않음
                    !a.checkVisibility()
                  )
                    continue
                  const u = new URL(a.href, location.href)
                  if (u.origin !== location.origin) continue
                  if (
                    u.pathname === location.pathname &&
                    u.search === location.search &&
                    !u.hash
                  )
                    continue
                  a.dataset.browserItem = String(out.length)
                  out.push(h)
                  if (out.length >= n) break
                }
                return out
              }, LINKS)
              if (!hrefs.length) counts["4-none"]++
              const here = page.url()
              for (let i = 0; i < hrefs.length; i++) {
                const link = page.locator(`[data-browser-item="${i}"]`)
                const popup = ctx
                  .waitForEvent("page", { timeout: NEW_TAB_TIMEOUT })
                  .catch(() => null)
                let why = ""
                await link.scrollIntoViewIfNeeded().catch(() => {})
                await link
                  .click({ modifiers: ["ControlOrMeta"], timeout: WAIT_MS })
                  .catch((e) => {
                    why = ` · 누름 실패: ${String(e).split("\n")[0].slice(0, 120)}`
                  })
                const other = await popup
                await page.waitForTimeout(300)
                counts["4"]++
                if (!other)
                  failures.push(
                    `${p.slug} ④ 「${hrefs[i]}」 — 플랫폼 글쇠로 눌러도 새 페이지가 열리지 않음${why}`
                  )
                if (page.url() !== here)
                  failures.push(
                    `${p.slug} ④ 「${hrefs[i]}」 — 원래 페이지가 옮겨 감(${page.url().replace(server.base, "")})`
                  )
                await other?.close().catch(() => {})
                if (page.url() !== here) await open(page, server.base, p)
              }
            }
          })
        // ⑫ 확대 200% — 640 × 450
        if (ITEMS.includes("12"))
          await unit(`${p.slug} ⑫ 확대 200%`, async (own) => {
            const ctx = own(
              await browser.newContext({
                viewport: { width: 640, height: 450 },
                locale: "ko-KR",
              })
            )
            const page = await ctx.newPage()
            if (await open(page, server.base, p)) {
              const m = await overflow(page)
              counts["12a"]++
              if (m.over > 0)
                failures.push(
                  `${p.slug} ⑫ 확대 200%(640) — 가로 넘침 ${m.over} ${m.who}`
                )
            }
          })
        // ⑭ 자바스크립트 끔
        if (ITEMS.includes("14"))
          await unit(`${p.slug} ⑭ 자바스크립트 끔`, async (own) => {
            const ctx = own(
              await browser.newContext({
                viewport: { width: 1280, height: 900 },
                locale: "ko-KR",
                javaScriptEnabled: false,
              })
            )
            const page = await ctx.newPage()
            // 붙기 전: 자바스크립트 끔(⑭ — 붙지 않는 쪽)
            const res = await page.goto(server.base + p.path, {
              waitUntil: "load",
            })
            counts["14"]++
            if (!res || res.status() >= 400)
              failures.push(
                `${p.slug} ⑭ 자바스크립트 끔 — 응답 ${res?.status()}`
              )
            else {
              const empty = await page.evaluate((part) => {
                const has = (el) =>
                  el.textContent.trim().length > 0 ||
                  el.querySelector(
                    "img, svg, input, select, textarea, button, canvas, video, [role]"
                  )
                if (!part) {
                  const main = document.querySelector("main")
                  return main && has(main) ? [] : ["main"]
                }
                const demos = [...document.querySelectorAll("[data-demo]")]
                if (!demos.length) return ["견본 절 0"]
                return demos.filter((d) => !has(d)).map((d) => d.dataset.demo)
              }, p.part)
              if (empty.length)
                failures.push(
                  `${p.slug} ⑭ 자바스크립트 끔 — 내용 없는 절 ${empty.join(" · ")}`
                )
            }
          })
        // C-027 ① 칸 밖으로 넘친 내용 — 폭 넷 × 밀도 셋
        if (ITEMS.includes("27"))
          await unit(`${p.slug} C-027 ①`, async (own) => {
            const ctx = own(
              await browser.newContext({
                viewport: { width: 1280, height: 900 },
                locale: "ko-KR",
              })
            )
            const page = await ctx.newPage()
            if (await open(page, server.base, p)) {
              for (const d of ["compact", "regular", "roomy"])
                for (const w of [320, 360, 768, 1280]) {
                  await setViewport(page, { width: w, height: 900 })
                  await page.evaluate((density) => {
                    for (const el of [
                      document.documentElement,
                      ...document.querySelectorAll(".kui-scope"),
                    ])
                      el.dataset.density = density
                  }, d)
                  await page.waitForTimeout(120)
                  const measure = () =>
                    page.evaluate(() => {
                      const out = []
                      // 칸(el)에서 이 요소(x)까지 — 숨김 · 절대 위치 · 잘라 숨김 · 말줄임이면 재지 않음
                      const skip = (x, el) => {
                        for (
                          let y = x;
                          y && y !== el.parentElement;
                          y = y.parentElement
                        ) {
                          const s = getComputedStyle(y)
                          if (
                            s.display === "none" ||
                            s.visibility === "hidden" ||
                            (y !== el &&
                              (s.position === "absolute" ||
                                s.position === "fixed")) ||
                            s.clip !== "auto" ||
                            s.clipPath !== "none" ||
                            s.textOverflow === "ellipsis" ||
                            s.webkitLineClamp !== "none" ||
                            y.classList.contains("kui-sr-only") ||
                            y.classList.contains("kui-sr-block") ||
                            y.classList.contains("sr-only")
                          )
                            return true
                        }
                        return false
                      }
                      const SEL =
                        'main :is(button, [role="button"], [role="tab"], [role="switch"], [role="radio"], [role="checkbox"], [data-slot$="badge"], [data-slot="tag"])'
                      for (const el of document.querySelectorAll(SEL)) {
                        const r = el.getBoundingClientRect()
                        if (
                          !r.width ||
                          !r.height ||
                          !el.checkVisibility() ||
                          el.closest('[aria-hidden="true"], [inert]')
                        )
                          continue
                        const boxes = []
                        for (const c of el.querySelectorAll("*"))
                          if (!skip(c, el))
                            boxes.push(c.getBoundingClientRect())
                        const walker = document.createTreeWalker(
                          el,
                          NodeFilter.SHOW_TEXT
                        )
                        for (
                          let t = walker.nextNode();
                          t;
                          t = walker.nextNode()
                        ) {
                          if (
                            !t.textContent.trim() ||
                            skip(t.parentElement, el)
                          )
                            continue
                          const range = document.createRange()
                          range.selectNodeContents(t)
                          boxes.push(range.getBoundingClientRect())
                        }
                        for (const bx of boxes) {
                          if (!bx.width || !bx.height) continue
                          const o = Math.max(
                            r.top - bx.top,
                            bx.bottom - r.bottom,
                            r.left - bx.left,
                            bx.right - r.right
                          )
                          if (o > 1) {
                            out.push(
                              `${el.closest("[data-slot]")?.dataset.slot ?? el.tagName.toLowerCase()} 「${(el.textContent ?? "").trim().slice(0, 16)}」 ${o.toFixed(1)}px`
                            )
                            break
                          }
                        }
                        if (out.length >= 3) break
                      }
                      return out
                    })
                  let bad = await measure()
                  // 폭 · 밀도를 바꾼 직후의 움직임(컨테이너 질의로 바뀌는 배치)을 재지 않게 — 넘침이 보이면 0.4초 뒤 한 번 더 재서 그때도 넘친 것만
                  if (bad.length) {
                    await page.waitForTimeout(400)
                    bad = await measure()
                  }
                  counts["27"]++
                  for (const b of bad)
                    failures.push(
                      `${p.slug} C-027 ① ${w}px ${d} — 칸 밖으로 넘침 ${b}`
                    )
                  if (bad.length) break
                }
            }
          })
      }
    } finally {
      await closeWithin(browser)
    }
  }
  // ⑫ 글자만 200% — 파이어폭스 글자 배율
  if (ITEMS.includes("12")) {
    const MIN = 28
    const browser = await firefox.launch({
      firefoxUserPrefs: {
        "font.minimum-size.ko": MIN,
        "font.minimum-size.x-western": MIN,
        "font.minimum-size.x-unicode": MIN,
      },
    })
    try {
      for (const p of PAGES)
        await unit(`${p.slug} ⑫ 글자만 200%`, async (own) => {
          const ctx = own(
            await browser.newContext({
              viewport: { width: 1280, height: 900 },
              locale: "ko-KR",
            })
          )
          const page = await ctx.newPage()
          if (await open(page, server.base, p)) {
            const probe = await page.evaluate(() => {
              const s = document.createElement("span")
              s.textContent = "가"
              s.style.cssText =
                "font-size:10px;line-height:normal;position:absolute;top:0;left:0"
              document.body.append(s)
              const h = s.getBoundingClientRect().height
              s.remove()
              return h
            })
            if (probe < MIN)
              failures.push(
                `${p.slug} ⑫ 글자만 200% — 최소 글자 크기가 걸리지 않음(10px 글 높이 ${probe.toFixed(1)})`
              )
            const m = await overflow(page)
            counts["12b"]++
            if (m.over > 0)
              failures.push(
                `${p.slug} ⑫ 글자만 200%(1280) — 가로 넘침 ${m.over} ${m.who}`
              )
          }
        })
    } finally {
      await closeWithin(browser)
    }
  }
} catch (e) {
  failures.push(`실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  server.stop()
}

if (failures.length) {
  console.error(
    `점검 목록 부품 몫 실패 ${failures.length}건(페이지 ${PAGES.length}${process.env.BROWSER_PART ? ` · 몫 ${process.env.BROWSER_PART}` : ""})\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `점검 목록 부품 몫 통과 — 페이지 ${PAGES.length}${process.env.BROWSER_PART ? `(몫 ${process.env.BROWSER_PART})` : ""} · ④ 새 탭 링크 ${counts["4"]}(링크 없는 페이지 ${counts["4-none"]}) · ⑫ 확대 200% ${counts["12a"]} · 글자만 200% ${counts["12b"]} · ⑭ 자바스크립트 끔 ${counts["14"]} · C-027 ① 칸 밖 넘침 ${counts["27"]}(폭 × 밀도)`
)
