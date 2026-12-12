// 예제 페이지 list-detail-page(D10 ⑤ — examples/list-detail-page.tsx) — 테스트 몸은 _example.mjs · 이름은 여기 글자 그대로(점검 표가 이름으로 행을 찾는다)
import { frameCheck, jsOffCheck, widthCheck } from "./_example.mjs"

export default {
  slug: "example-list-detail-page",
  path: "/examples/list-detail-page",
  tests: {
    "예제 페이지 list-detail-page — 템플릿 하나가 셸 안에 · main 하나 · h1 하나 · 렌더 검사 위반 0":
      frameCheck("list-detail-page"),
    "예제 페이지 list-detail-page — 너비 넷 넘침 0": widthCheck(),
    "예제 페이지 list-detail-page — 자바스크립트 끔 · 서버 그림에 템플릿 · h1 · 링크":
      jsOffCheck("list-detail-page"),
    "예제 페이지 list-detail-page — 주소의 항목(?id=)이 상세 영역 · 좁은 너비는 상세만":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open({ id: "ap-002" })
        const panel = t.page.locator('[data-slot="list-detail-panel"]')
        const list = t.page.locator('[data-slot="list-detail-list"]')
        t.ok(
          (await panel.textContent()).includes("AP-002"),
          "상세 영역이 그 항목"
        )
        t.ok(await list.isVisible(), "넓으면 목록도")
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open({ id: "ap-002" })
        t.ok(await panel.isVisible(), "좁으면 상세")
        t.ok(!(await list.isVisible()), "좁으면 목록 숨음")
      },
  },
}
