// 읽기 전용 포커스 탐침(결정 184 뒤) — 날짜 · 시간 필드의 읽기 전용이 Tab으로 들어갔을 때(포커스 모드)도 들리는지 남긴다.
// 브라우즈 모드(↓)에서는 바로 앞 라벨 줄 「… 읽기 전용」으로 들렸고(NVDA 4차), Tab으로 바로 들어가면 그 줄을 지나치므로
// 세그먼트를 읽을 때 그룹 이름에서 들려야 한다. 대조로 페이지마다 읽기 전용이 아닌 첫 필드도 함께 검사한다
// 돌리기: `pnpm sr:record focus-readonly.spec` → .sr-out/<스크린 리더>-probe/focus-readonly-<slug>.json
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { READER, WIN, enterWebContent, test } from "./reader.mjs"

const OUT = path.resolve(`.sr-out/${READER}-probe`)
mkdirSync(OUT, { recursive: true })

const SLUGS = (process.env.FOCUS_PARTS ?? "date-field,time-field,date-range")
  .split(",")
  .filter(Boolean)
test.use({ extraHTTPHeaders: { "x-kui-view": "canvas" } })
// 설정은 전체 기록(record.spec.mjs)과 같게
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

for (const slug of SLUGS)
  test(`읽기 전용 포커스 — ${slug}`, async ({ page, sr, browserName }) => {
    await openReady(page, `/parts/${slug}`)
    await enterWebContent(page, sr, browserName)
    // 검사할 필드마다 앞에 포커스 위치(버튼)를 두고 표시한다 — 거기서 Tab을 누르면 그 필드의 첫 세그먼트이다
    const groups = await page.evaluate(() => {
      const nameOf = (g) =>
        g.getAttribute("aria-label") ??
        (g.getAttribute("aria-labelledby") ?? "")
          .split(" ")
          .map((id) => document.getElementById(id)?.textContent ?? "")
          .join(" ")
      const all = [
        ...new Set(
          [...document.querySelectorAll('[role="spinbutton"]')].map((e) =>
            e.closest('[role="group"]')
          )
        ),
      ].filter(Boolean)
      const ro = all.filter((g) => nameOf(g).includes("읽기 전용"))
      const plain = all.find(
        (g) => !g.querySelector('[aria-readonly="true"],[aria-disabled="true"]')
      )
      return [plain, ...ro].filter(Boolean).map((g, i) => {
        const at = document.createElement("button")
        at.type = "button"
        at.id = `kui-ro-${i}`
        at.textContent = `kuiro${i}`
        const field = g.closest(
          '[data-slot="date-field"],[data-slot="time-field"]'
        )
        ;(field ?? g).before(at)
        return {
          name: nameOf(g),
          readOnly: i > 0,
          segments: g.querySelectorAll('[role="spinbutton"]').length,
        }
      })
    })
    for (const [i, g] of groups.entries()) {
      await sr.capture(() => page.focus(`#kui-ro-${i}`), { capture: true })
      g.steps = []
      for (let n = 0; n < g.segments; n++) {
        await sr.clearSpokenPhraseLog()
        // capture: true — 말이 1초 끊길 때까지 모두 받는다. 기본("initial")은 첫 마디 하나만 받고 뒷말을 버려(guidepup NVDAClient.js),
        // 보통 필드의 첫 Tab에서 그룹 이름만 남았다(2026-12-11 — 읽기 모드가 바뀌며 말이 둘로 나뉘는 위치인지 이것으로 가른다)
        await sr.press("Tab", { capture: true })
        const said = await sr.spokenPhraseLog()
        g.steps.push({
          said,
          // 세그먼트의 역할 말(값조절기)이 없음
          noRole: !said.join(" ").includes("값조절기"),
          // 정말 그 필드의 세그먼트에 섰는지
          focus: await page.evaluate(() => {
            const e = document.activeElement
            return `${e?.getAttribute("role") ?? e?.localName} ${e?.getAttribute("aria-label") ?? ""} readonly=${e?.getAttribute("aria-readonly") ?? "-"}`
          }),
        })
      }
      g.heard = g.steps.some((s) => s.said.join(" ").includes("읽기 전용"))
    }
    writeFileSync(
      path.join(OUT, `focus-readonly-${slug}.json`),
      JSON.stringify({ reader: READER, slug, groups }, null, 1) + "\n"
    )
  })
