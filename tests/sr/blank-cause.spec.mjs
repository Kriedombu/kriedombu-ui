// 빈줄 원인 가르기 탐침(결정 183 N2) — NVDA 3차 · 4차에서 「빈줄」이 새로 난 쪽마다 의심 요소를 하나씩 끄고 다시 듣는다.
// 빈줄 탐침(blank-probe) 1 · 4번으로 확인된 꼴은 둘뿐(블록 사이 빈 감춘 요소 · 감춘 표 싸개)이고, tabs · split-pane처럼 본문에 감춘 글이 없는
// 쪽에도 빈줄이 났다(2차 → 3차 사이 결정 174 — 감춘 글 공백 의사 요소 · 시험용 값 칸 TestOut(aria-hidden output) · SrGap).
// 꼴 넷(같은 쪽 · 같은 실행):
//   그대로 · 의사요소끔(.kui-sr-only ::before · ::after 없음) · 숨김요소끔(aria-hidden="true" 요소 display none) ·
//   빈감춤끔(글 없는 .kui-sr-only — 알림 자리 aria-live · status 빼고 — display none)
// 대조: list · checkbox(SrGap · TestOut이 있어도 빈줄이 안 나던 쪽)
// 돌리기: `pnpm sr:record blank-cause.spec` → .sr-out/<낭독기>-probe/blank-cause/<slug>--<꼴>.json(빈줄 수 · 앞뒤 줄 · 읽은 말) · 쪽 × 꼴마다 시험 하나
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { READER, WIN, enterWebContent, test, walk } from "./reader.mjs"

const OUT = path.resolve(`.sr-out/${READER}-probe/blank-cause`)
mkdirSync(OUT, { recursive: true })

const SLUGS = (
  process.env.BLANK_PARTS ??
  "banner,chart-bars,chart-area-donut,editable-table,tabs,site-frame,plain-frame,split-pane,radio-group,choice-card,command-result,list,checkbox"
)
  .split(",")
  .filter(Boolean)

/** [꼴, 쪽에 하는 일(브라우저 안)] */
const VARIANTS = [
  ["그대로", null],
  [
    "의사요소끔",
    () => {
      const s = document.createElement("style")
      s.textContent =
        ".kui-sr-only::before,.kui-sr-only::after{content:none!important}"
      document.head.append(s)
    },
  ],
  [
    "숨김요소끔",
    () => {
      for (const el of document.querySelectorAll('[aria-hidden="true"]'))
        el.style.setProperty("display", "none", "important")
    },
  ],
  [
    "빈감춤끔",
    () => {
      for (const el of document.querySelectorAll(".kui-sr-only"))
        if (
          !el.textContent.trim() &&
          !el.hasAttribute("aria-live") &&
          !/^(status|alert|log)$/.test(el.getAttribute("role") ?? "")
        )
          el.style.setProperty("display", "none", "important")
    },
  ],
]

test.use({ extraHTTPHeaders: { "x-kui-view": "canvas" } })
// 기록(record.spec)과 같은 설정 — 화면 배치 끔 · 강조 끔
if (WIN)
  test.use({
    nvdaStartOptions: {
      capture: "initial",
      settings: {
        virtualBuffers: { useScreenLayout: false },
        vision: {
          NVDAHighlighter: {
            enabled: false,
            highlightFocus: false,
            highlightNavigator: false,
            highlightBrowseMode: false,
          },
        },
      },
    },
  })

const isBlank = (s) => /(^|, )빈줄$/.test(s ?? "") || s === "blank"

for (const slug of SLUGS)
  for (const [name, fn] of VARIANTS)
    test(`빈줄 원인 — ${slug} · ${name}`, async ({ page, sr, browserName }) => {
      await openReady(page, `/parts/${slug}`)
      if (fn) await page.evaluate(fn)
      const first = await enterWebContent(page, sr, browserName)
      const { said, end, repeated, stalled } = await walk(sr, undefined, first)
      const where = said.flatMap((s, i) =>
        isBlank(s) ? [{ at: i + 1, prev: said[i - 1], next: said[i + 1] }] : []
      )
      writeFileSync(
        path.join(OUT, `${slug}--${name}.json`),
        JSON.stringify(
          {
            reader: READER,
            slug,
            variant: name,
            end,
            repeated,
            stalled,
            steps: said.length,
            blanks: where.length,
            where,
            said,
          },
          null,
          1
        ) + "\n"
      )
    })
