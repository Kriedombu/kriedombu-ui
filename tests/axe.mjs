// axe(WCAG 2.2 AA)의 하나뿐인 입구 — 컴포넌트 테스트 · 열린 패널(open-axe) · 테스트 도구(check:a11y · check:common)가 모두 이것으로 검사한다(check:test-waits ㉒)
//   검사하기 전에 앱 요청 · 옮김이 조용해질 때까지 기다린다(tests/lib.mjs appQuiet) — 새로고침 도중 <title>이 빈 문서를 검사하지 않게
//   공통 테스트는 처음 그림만 보므로, 눌러야 나타나는 것(토스트 · 결과 영역 …)은 컴포넌트 테스트가 axe()로 검사한다
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"

import { appQuiet } from "./lib.mjs"

export const AXE_SOURCE = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8"
)
export const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

/**
 * 걸린 것 — [{ id, impact, help, n, target, why, nodes }](target · why는 첫 노드 · nodes는 앞 셋). rules를 주면 그 규칙만, 아니면 AXE_TAGS. root는 검사할 곳(선택자 — 없으면 문서)
 */
export async function axeViolations(page, { rules, root } = {}) {
  await appQuiet(page)
  if (!(await page.evaluate(() => Boolean(window.axe))))
    await page.addScriptTag({ content: AXE_SOURCE })
  return page.evaluate(
    ([tags, r, sel]) =>
      window.axe
        .run(
          sel ?? document,
          r
            ? { runOnly: { type: "rule", values: r } }
            : { runOnly: { type: "tag", values: tags } }
        )
        .then((x) =>
          x.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            n: v.nodes.length,
            nodes: v.nodes.slice(0, 3).map((n) => ({
              target: n.target.join(" "),
              why: n.failureSummary?.split("\n")[1]?.trim() ?? "",
            })),
            target: v.nodes[0].target.join(" "),
            why: v.nodes[0].failureSummary?.split("\n")[1]?.trim() ?? "",
          }))
        ),
    [AXE_TAGS, rules ?? null, root ?? null]
  )
}

/** 걸린 것의 글 — 없으면 빈 줄 */
export async function axe(page, root) {
  return (await axeViolations(page, { root }))
    .map((v) => `${v.id} ${v.target} ${v.why}`)
    .join(" / ")
}
