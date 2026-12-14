#!/usr/bin/env node
// 문서 사이트 미리보기(쇼케이스 재설계 — 설계 4-3 · 5-2)의 원본 목록과 그림.
//   node scripts/showcase-pv.mjs index [--check] — app/_showcase/pv/의 원본(card/<slug> · ex/<slug>/<이름> · hero)에서 목록 app/_showcase/pv/index.ts를 만든다
//     (--check: 다시 만든 것 = 커밋한 것). 프레임 · 마크는 원본 글에서 읽는다 — "use client" 모듈의 export const는 서버에서 문자열이 아니라 클라이언트 참조
//   node scripts/showcase-pv.mjs shoot — 떠 있는 검토 서버(KUI_BASE · 기본 http://localhost:3210)의 /pv/<키>를 찍어 public/showcase/pv/에 둔다(git 밖 —
//     공개 미리보기 때 다시 찍음). card 340×226 · scene 680×452 · hero 560×400 · 배율 2 · 라이트 · 다크. card 프레임 가로 넘침은 실패.
//     원본의 마크: export const viewport = [w, h](창) · clip = [x, y, w, h](찍을 영역) · press = "<버튼 이름>"(누른 뒤) · scroll = "end"(끝까지 내린 뒤).
//     data-pv-mark 요소의 상자는 boxes.json(홈 주석 그림의 번호 자리). ONLY=card/button,… 로 좁힘
//     활용 사례 썸네일: 예제 페이지(examples/examples.json pages)의 /examples/<slug>를 1280×800 · 배율 1로 → page-<slug>.png(ONLY=page/<slug>)
// 예제(ex/…)는 찍지 않는다 — 상세 페이지가 실제 컴포넌트로 그린다(미리보기 설정의 테마 · 밀도 · radius가 닿아야 함 · 설계 2-3)
import fs from "node:fs"
import path from "node:path"

const SRC = "app/_showcase/pv"
const INDEX = path.join(SRC, "index.ts")
const OUT = "public/showcase/pv"
const cmd = process.argv[2]

const keys = () =>
  fs
    .globSync("**/*.tsx", { cwd: SRC })
    .map((f) => f.replace(/\.tsx$/, ""))
    .sort()
const text = (k) => fs.readFileSync(path.join(SRC, k + ".tsx"), "utf8")
const frameOf = (k) =>
  text(k).match(/export const frame = "(\w+)"/)?.[1] ??
  (k.startsWith("ex/") ? "example" : "card")

function index() {
  const ks = keys()
  if (!ks.length) throw new Error(`${SRC}에 원본이 없다`)
  return `// 만들어진 파일 — node scripts/showcase-pv.mjs index(손으로 고치지 않음)
export type PvFrame = "card" | "scene" | "example" | "hero"
export const PREVIEWS: Record<
  string,
  { frame: PvFrame; load: () => Promise<{ default: () => React.ReactNode }> }
> = {
${ks.map((k) => `  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: {\n    frame: ${JSON.stringify(frameOf(k))},\n    load: () => import(${JSON.stringify("./" + k)}),\n  },`).join("\n")}
}
`
}

if (cmd === "index") {
  const want = index()
  if (process.argv.includes("--check")) {
    const have = fs.existsSync(INDEX) ? fs.readFileSync(INDEX, "utf8") : ""
    if (have !== want) {
      console.error(
        `${INDEX}이 원본과 다르다 — node scripts/showcase-pv.mjs index`
      )
      process.exit(1)
    }
    console.log(`미리보기 목록 검사 통과 — 원본 ${keys().length}`)
  } else {
    fs.writeFileSync(INDEX, want)
    console.log(`미리보기 목록 ${keys().length} — ${INDEX}`)
  }
} else if (cmd === "shoot") {
  const { chromium } = await import("playwright")
  const { closeWithin, failLine, runUnit, unitLimit } =
    await import("./lib/line-timeout.mjs")
  const { openReady, WAIT_MS } = await import("../tests/lib.mjs")
  const BASE = process.env.KUI_BASE ?? "http://localhost:3210"
  const only = process.env.ONLY?.split(",")
  const want = keys().filter(
    (k) => !k.startsWith("ex/") && (!only || only.includes(k))
  )
  // 활용 사례(홈 아래 밴드 · 템플릿 #showcase) 썸네일 — 예제 페이지 첫 화면(설계 3-1 · 1-2)
  const pages = JSON.parse(
    fs.readFileSync("examples/examples.json", "utf8")
  ).pages.filter((e) => !only || only.includes(`page/${e.slug}`))
  const SIZE = { card: [340, 226], scene: [680, 452], hero: [560, 400] }
  // 시간 제한 단위 = 그림 한 장(열기 · 누름 · 찍기). 상한 60초 — 2026-12-14 한 바퀴 126장 × 2를 97초에 찍음(한 장 1초 아래)의 60배 넘게 · LINE_TIMEOUT_MS로 오버라이드
  const LIMIT = unitLimit(60_000)
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch()
  const fails = []
  const boxes = {}
  /** 한 장 — 창 크기 · 모드의 새 컨텍스트를 단위가 맡아 닫는다 */
  const shot = (name, [w, h], scheme, scale, fn) =>
    runUnit(name, LIMIT, async (own) => {
      const ctx = own(
        await browser.newContext({
          viewport: { width: w, height: h },
          deviceScaleFactor: scale,
          colorScheme: scheme,
          reducedMotion: "reduce",
        })
      )
      return fn(await ctx.newPage())
    }).catch((e) => fails.push(failLine(name, e)))
  for (const scheme of ["light", "dark"]) {
    for (const k of want) {
      const f = frameOf(k)
      const src = text(k)
      const vp = src.match(/export const viewport = \[(\d+), (\d+)\]/)
      const cl = src.match(/export const clip = \[(\d+), (\d+), (\d+), (\d+)\]/)
      const size = vp ? [Number(vp[1]), Number(vp[2])] : (SIZE[f] ?? SIZE.card)
      await shot(`${k} ${scheme}`, size, scheme, 2, async (page) => {
        const res = await openReady(page, `${BASE}/pv/${k}`)
        if (!res?.ok()) throw new Error(`응답 ${res?.status()}`)
        await page.addStyleTag({
          content:
            "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}",
        })
        const press = src.match(/export const press = "([^"]+)"/)?.[1]
        if (press) {
          await page.getByRole("button", { name: press }).click()
          await page
            .getByRole("alertdialog")
            .or(page.getByRole("dialog"))
            .first()
            .waitFor({ state: "visible", timeout: WAIT_MS })
        }
        if (/export const scroll = "end"/.test(src)) {
          await page.evaluate(() =>
            window.scrollTo({
              top: document.documentElement.scrollHeight,
              behavior: "instant",
            })
          )
          await page
            .locator('[data-slot="back-to-top"]')
            .waitFor({ state: "visible", timeout: WAIT_MS })
        }
        // 열린 채 그린 오버레이 · 포털이 자리를 잡을 한 틱(이유: 문서 그림 찍기 — 테스트 아님)
        await page.waitForTimeout(150)
        const file = `${k.replaceAll("/", "-")}${scheme === "dark" ? "-dark" : ""}.png`
        await page.screenshot({
          path: path.join(OUT, file),
          ...(cl && {
            clip: { x: +cl[1], y: +cl[2], width: +cl[3], height: +cl[4] },
          }),
        })
        if (scheme === "light") {
          const marks = await page.$$eval("[data-pv-mark]", (els) =>
            els.map((e) => {
              const r = e.getBoundingClientRect()
              return {
                mark: e.getAttribute("data-pv-mark"),
                x: r.x,
                y: r.y,
                w: r.width,
                h: r.height,
              }
            })
          )
          if (marks.length) boxes[k] = marks
        }
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth
        )
        if (over > 0 && f !== "scene")
          fails.push(`${k} ${scheme} — 가로 넘침 ${over}px`)
      })
    }
    for (const e of pages) {
      await shot(
        `page/${e.slug} ${scheme}`,
        [1280, 800],
        scheme,
        1,
        async (page) => {
          const res = await openReady(page, `${BASE}/examples/${e.slug}`)
          if (!res?.ok()) throw new Error(`응답 ${res?.status()}`)
          await page.screenshot({
            path: path.join(
              OUT,
              `page-${e.slug}${scheme === "dark" ? "-dark" : ""}.png`
            ),
          })
        }
      )
    }
  }
  await closeWithin(browser)
  const boxFile = path.join(OUT, "boxes.json")
  const prev =
    only && fs.existsSync(boxFile)
      ? JSON.parse(fs.readFileSync(boxFile, "utf8"))
      : {}
  fs.writeFileSync(boxFile, JSON.stringify({ ...prev, ...boxes }, null, 1))
  console.log(
    `미리보기 ${want.length} · 활용 사례 ${pages.length} × 라이트 · 다크 · 실패 ${fails.length}`
  )
  for (const f of fails) console.log("  " + f)
  process.exit(fails.length ? 1 : 0)
} else {
  console.error("node scripts/showcase-pv.mjs index [--check] | shoot")
  process.exit(2)
}
