// 읽기 전용 초점 탐침(결정 184 뒤) — 날짜 · 시간 칸의 읽기 전용이 Tab으로 들어갔을 때(초점 모드)도 들리는지 남긴다.
// 열람 모드(↓)에서는 바로 앞 이름표 줄 「… 읽기 전용」으로 들렸고(NVDA 4차), Tab으로 바로 들어가면 그 줄을 지나치므로
// 구획을 읽을 때 묶음 이름에서 들려야 한다. 대조로 쪽마다 읽기 전용이 아닌 첫 칸도 함께 잰다
// 돌리기: `pnpm sr:record focus-readonly.spec` → .sr-out/<낭독기>-probe/focus-readonly-<slug>.json
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { expect } from "@playwright/test"

import { openReady } from "../lib.mjs"
import { READER, WIN, enterWebContent, test } from "./reader.mjs"

const OUT = path.resolve(`.sr-out/${READER}-probe`)
mkdirSync(OUT, { recursive: true })
/** 구획의 역할 말이 이만큼 안에 오지 않으면 「없음」 */
const NO_ROLE_MS = 5000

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
  test(`읽기 전용 초점 — ${slug}`, async ({ page, sr, browserName }) => {
    await openReady(page, `/parts/${slug}`)
    await enterWebContent(page, sr, browserName)
    // 잴 칸마다 앞에 초점 자리(단추)를 두고 표시한다 — 거기서 Tab을 누르면 그 칸의 첫 구획이다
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
        await sr.press("Tab")
        await sr.lastSpokenPhrase()
        // 보통 칸의 첫 Tab은 그룹 이름만 남았다(2026-12-11) — 말이 늦게 오는 것을 놓친 것인지 가르려고 구획의 역할 말까지 5초 기다린다
        const noRole = await expect
          .poll(async () => (await sr.spokenPhraseLog()).join(" "), {
            timeout: NO_ROLE_MS,
          })
          .toContain("값조절기")
          .then(() => false)
          .catch(() => true)
        g.steps.push({
          said: await sr.spokenPhraseLog(),
          // 5초 안에 구획의 역할 말(값조절기)이 오지 않음
          noRole,
          // 정말 그 칸의 구획에 섰는지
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
