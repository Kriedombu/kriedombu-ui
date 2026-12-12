// 포커스 모드 탐침(결정 174 F2) — 날짜 · 시간 필드에서 Tab으로 세그먼트를 옮길 때 스크린 리더가 「연도 · 월 · 일 · 시 · 분」 세그먼트 이름을
// 말하는지 남긴다. 둘러보기(↓)에서는 라벨이 있는 필드가 값만 읽혔다(date-field 「11」 · 「11」 — NVDA 2차 기록).
// 돌리기: `SR_SKIP_BUILD=1 pnpm sr:record focus-probe` → .sr-out/<스크린 리더>-probe/focus-<slug>.json
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { READER, WIN, enterWebContent, test } from "./reader.mjs"

const OUT = path.resolve(`.sr-out/${READER}-probe`)
mkdirSync(OUT, { recursive: true })

const SLUGS = (process.env.FOCUS_PARTS ?? "date-field,time-field,date-range")
  .split(",")
  .filter(Boolean)
// 설정은 전체 기록(record.spec.mjs)과 같게
// 캔버스 보기 — 사용법 블록 없이 데모만(app/(kui)/parts/[slug]/page.tsx)
test.use({ extraHTTPHeaders: { "x-kui-view": "canvas" } })
// NVDA 강조 표시는 끈다 — 화면을 덮어 다른 테스트 그림에 남지 않게(스팀덱 탐침과 같은 설정)
if (WIN)
  test.use({
    nvdaStartOptions: {
      capture: "initial",
      settings: {
        // 화면 배치 끔 — 누를 수 있는 요소마다 한 줄(NVDA ↓는 줄 단위 · 켜면 인라인 버튼 · 링크가 한 줄로 읽힘 · 스팀덱 A 측정 2026-12-09).
        // 실제 NVDA 사용자의 기본값은 켬 — 대본의 NVDA 줄은 「화면 배치 끔」 기준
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

// Tab 횟수 — 페이지 앞쪽 날짜 · 시간 필드 몇 개를 지나기에 넉넉한 수
const TABS = Number(process.env.FOCUS_TABS ?? 30)

for (const slug of SLUGS)
  test(`포커스 모드 탐침 — ${slug}`, async ({ page, sr, browserName }) => {
    await openReady(page, `/parts/${slug}`)
    await enterWebContent(page, sr, browserName)
    const steps = []
    for (let i = 0; i < TABS; i++) {
      await sr.clearSpokenPhraseLog()
      await sr.press("Tab")
      // 낭독이 끝나기를 기다림 — Guidepup이 말이 그칠 때까지 기다려 돌려준다(전체 기록 walk와 같은 패턴)
      await sr.lastSpokenPhrase()
      const log = await sr.spokenPhraseLog()
      const focus = await page.evaluate(() => {
        const e = document.activeElement
        return e
          ? `${e.tagName.toLowerCase()}${e.getAttribute("role") ? `[role=${e.getAttribute("role")}]` : ""} ${e.getAttribute("aria-label") ?? ""} ${(e.textContent ?? "").trim().slice(0, 20)}`
          : ""
      })
      steps.push({ tab: i + 1, focus, said: log })
    }
    writeFileSync(
      path.join(OUT, `focus-${slug}.json`),
      JSON.stringify({ reader: READER, slug, steps }, null, 1) + "\n"
    )
  })
