// 예제 페이지 detail-page(D10 ⑤ — examples/detail-page.tsx) — 테스트 몸은 _example.mjs · 이름은 여기 글자 그대로(점검 표가 이름으로 행을 찾는다)
import { frameCheck, jsOffCheck, widthCheck } from "./_example.mjs"

export default {
  slug: "example-detail-page",
  path: "/examples/detail-page",
  tests: {
    "예제 페이지 detail-page — 템플릿 하나가 셸 안에 · main 하나 · h1 하나 · 렌더 검사 위반 0":
      frameCheck("detail-page"),
    "예제 페이지 detail-page — 너비 넷 넘침 0": widthCheck(),
    "예제 페이지 detail-page — 자바스크립트 끔 · 서버 그림에 템플릿 · h1 · 링크":
      jsOffCheck("detail-page"),
  },
}
