// 스크린 리더가 컴포넌트 페이지(캔버스 보기)마다 읽은 말을 원문 그대로 남긴다 — 대본(기대)을 짐작하지 않고 쓰기 위한 재료(D17)
// 화면 배치(useScreenLayout)는 끔 — SR_LAYOUT=1이면 NVDA 사용자 기본값인 켬으로(결과 폴더를 SR_OUT으로 따로 준다 · 붙어 읽힌 곳은 tests/sr/glue.mjs가 끔 기록과 견줌)
// 페이지 목록은 컴포넌트 목록 전부(scripts/lib/paths.mjs parts() — PARTS=slug,…로 좁힘) · 결과는 SR_OUT(기본 .sr-out/<스크린 리더>)/<slug>.json
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { parts } from "../../scripts/lib/paths.mjs"
import { openReady } from "../lib.mjs"
import { READER, WIN, enterWebContent, test, walk } from "./reader.mjs"

const OUT = path.resolve(process.env.SR_OUT ?? `.sr-out/${READER}`)
mkdirSync(OUT, { recursive: true })

// 캔버스 보기 — 사용법 블록 없이 데모만(app/(kui)/parts/[slug]/page.tsx)
test.use({ extraHTTPHeaders: { "x-kui-view": "canvas" } })
// NVDA 강조 표시는 끈다 — 화면을 덮어 다른 테스트 그림에 남지 않게(리눅스 기계 탐침과 같은 설정)
if (WIN)
  test.use({
    nvdaStartOptions: {
      capture: "initial",
      settings: {
        // 화면 배치 끔 — 누를 수 있는 요소마다 한 줄(NVDA ↓는 줄 단위 · 켜면 인라인 버튼 · 링크가 한 줄로 읽힘 · 리눅스 기계 A 측정 2026-12-09).
        // 실제 NVDA 사용자의 기본값은 켬 — 대본의 NVDA 줄은 「화면 배치 끔」 기준
        virtualBuffers: { useScreenLayout: process.env.SR_LAYOUT === "1" },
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

for (const p of parts())
  test(`${p.slug} — 읽은 말 기록`, async ({ page, sr, browserName }) => {
    const started = Date.now()
    await openReady(page, `/parts/${p.slug}`)
    const first = await enterWebContent(page, sr, browserName)
    const { said, end, repeated, stalled } = await walk(sr, undefined, first)
    if (repeated)
      console.log(
        `되풀이로 그침 — ${p.slug}: 「${repeated}」 (${said.length}걸음)`
      )
    if (stalled)
      console.log(
        `한 걸음 40초 넘어 그침 — ${p.slug}: ${stalled.step}걸음째 · 앞 말 「${stalled.after}」`
      )
    writeFileSync(
      path.join(OUT, `${p.slug}.json`),
      JSON.stringify(
        {
          slug: p.slug,
          layer: p.layer,
          reader: READER,
          end,
          // 10번을 넘어 되풀이한 말 — 그 자리에서 그쳤다(고칠 것 후보)
          repeated,
          // 한 걸음이 40초를 넘어 그친 위치 — { step, after: 앞 말 }(고칠 것 후보)
          stalled,
          steps: said.length,
          ms: Date.now() - started,
          // 테스트 뒤 창 제목 — NVDA 진입 동안 바꾼 제목이 되돌아왔는지
          title: await page.title(),
          said,
        },
        null,
        1
      ) + "\n"
    )
  })
