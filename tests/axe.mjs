// 부품 시험 안에서 쓰는 axe — 공통 시험은 처음 그림만 보므로, 눌러야 나타나는 것(토스트 · 결과 자리 …)은 여기서 잰다
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"

const source = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8"
)
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

/** 걸린 것의 글 — 없으면 빈 줄 */
export async function axe(page, root) {
  if (!(await page.evaluate(() => Boolean(window.axe))))
    await page.addScriptTag({ content: source })
  return page.evaluate(
    ([tags, sel]) =>
      window.axe
        .run(sel ?? document, { runOnly: { type: "tag", values: tags } })
        .then((r) =>
          r.violations
            .map(
              (v) =>
                `${v.id} ${v.nodes[0].target.join(" ")} ${v.nodes[0].failureSummary?.split("\n")[1]?.trim() ?? ""}`
            )
            .join(" / ")
        ),
    [TAGS, root]
  )
}
