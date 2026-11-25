// 열린 판 · 창의 axe(WCAG 2.2 AA) — 공통 시험(check-common)은 닫힌 채로만 잰다
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"

const source = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8"
)
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

/** 네 테마에서 열어 보고(openIt) axe 0인지. except는 라이브러리 탓에 거르는 규칙 — 쓰는 쪽에 까닭을 적는다 */
export const openAxe =
  (openIt, except = []) =>
  async (t) => {
    for (const theme of ["web", "admin"])
      for (const mode of ["light", "dark"]) {
        await t.page.emulateMedia({ colorScheme: mode })
        await t.open()
        await t.page.evaluate((th) => {
          for (const el of [
            document.documentElement,
            ...document.querySelectorAll(".kui-scope"),
          ])
            el.dataset.kuiTheme = th
        }, theme)
        await openIt(t)
        await t.wait(300)
        await t.page.addScriptTag({ content: source })
        const v = await t.page.evaluate(
          (tags) =>
            window.axe
              .run(document, { runOnly: { type: "tag", values: tags } })
              .then((x) =>
                x.violations.map(
                  (y) =>
                    `${y.id} ×${y.nodes.length} ${y.nodes[0].target.join(" ")}`
                )
              ),
          TAGS
        )
        t.eq(
          v.filter((x) => !except.includes(x.split(" ")[0])),
          [],
          `${theme} ${mode} 열린 채 axe`
        )
      }
  }
