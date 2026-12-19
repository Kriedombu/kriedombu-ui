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
 * WCAG 태그 밖에서 더 켜는 규칙 — 쓰는 앱의 axe가 잡아 앱이 고칠 수 없는 패키지 결함으로 돌아왔다(2026-12-19).
 *  - label-content-name-mismatch(WCAG 2.5.3 · axe 4.13에서는 실험 규칙 · 4.14부터 기본으로 켜짐): 이름이 보이는 글을 담는지
 *  - region(best-practice): 글이 랜드마크 밖에 남지 않는지(사이드 로고 행 · 헤더 위 밴드 · 포털로 붙은 팝오버 칸)
 */
export const AXE_EXTRA_RULES = ["label-content-name-mismatch", "region"]
/** 「검토 필요(incomplete)」도 위반으로 세는 규칙 — 역할 없는 요소의 이름(aria-label · aria-labelledby)은 axe가 검토 필요로만 낸다 */
export const AXE_STRICT_INCOMPLETE = ["aria-prohibited-attr"]

/**
 * 걸린 것 — [{ id, impact, help, n, target, why, nodes }](target · why는 첫 노드 · nodes는 앞 셋). rules를 주면 그 규칙만, 아니면 AXE_TAGS + AXE_EXTRA_RULES(+ AXE_STRICT_INCOMPLETE의 검토 필요). root는 검사할 곳(선택자 — 없으면 문서)
 */
export async function axeViolations(page, { rules, root } = {}) {
  await appQuiet(page)
  if (!(await page.evaluate(() => Boolean(window.axe))))
    await page.addScriptTag({ content: AXE_SOURCE })
  return page.evaluate(
    ([tags, extra, strict, r, sel]) =>
      window.axe
        .run(
          sel ?? document,
          r
            ? { runOnly: { type: "rule", values: r } }
            : {
                runOnly: { type: "tag", values: tags },
                rules: Object.fromEntries(
                  extra.map((id) => [id, { enabled: true }])
                ),
              }
        )
        .then((x) =>
          [
            ...x.violations,
            ...x.incomplete.filter((v) => strict.includes(v.id)),
          ]
            .map((v) => {
              if (v.id !== "region") return v
              // 콤보박스가 aria-controls로 가진 열린 목록 팝업(body 끝 포털)은 콤보박스의 일부 — 목록은 콤보박스로만 닿는다(ARIA 1.2 combobox).
              // axe region은 이 소유를 따르지 않아 랜드마크 밖 글로 센다. 그 노드만 뺀다(다른 region 위반은 그대로)
              const owned = (n) => {
                const el = document.querySelector(n.target.join(" "))
                if (!el) return false
                const lists = [
                  ...(el.matches('[role="listbox"]') ? [el] : []),
                  ...el.querySelectorAll('[role="listbox"]'),
                ]
                return (
                  lists.length > 0 &&
                  lists.every(
                    (l) =>
                      l.id &&
                      document.querySelector(
                        `[role="combobox"][aria-controls~="${CSS.escape(l.id)}"]`
                      )
                  )
                )
              }
              return { ...v, nodes: v.nodes.filter((n) => !owned(n)) }
            })
            .filter((v) => v.nodes.length > 0)
            .map((v) => ({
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
    [
      AXE_TAGS,
      AXE_EXTRA_RULES,
      AXE_STRICT_INCOMPLETE,
      rules ?? null,
      root ?? null,
    ]
  )
}

/** 걸린 것의 글 — 없으면 빈 줄 */
export async function axe(page, root) {
  return (await axeViolations(page, { root }))
    .map((v) => `${v.id} ${v.target} ${v.why}`)
    .join(" / ")
}
