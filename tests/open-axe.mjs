// 열린 패널 · 다이얼로그의 axe(WCAG 2.2 AA) — 공통 테스트(check-common)는 닫힌 채로만 검사한다
import { axeViolations } from "./axe.mjs"
import { setLook } from "./lib.mjs"

/** 네 테마에서 열어 보고(openIt) axe 0인지. except는 라이브러리 탓에 거르는 규칙 — 쓰는 쪽에 이유를 적는다 */
export const openAxe =
  (openIt, except = []) =>
  async (t) => {
    for (const theme of ["web", "admin"])
      for (const mode of ["light", "dark"]) {
        await t.page.emulateMedia({ colorScheme: mode })
        await t.open()
        await setLook(t.page, { kuiTheme: theme }, { on: "all" })
        await openIt(t)
        await t.wait(300)
        const v = (await axeViolations(t.page)).map(
          (y) => `${y.id} ×${y.n} ${y.target}`
        )
        t.eq(
          v.filter((x) => !except.includes(x.split(" ")[0])),
          [],
          `${theme} ${mode} 열린 채 axe`
        )
      }
  }
