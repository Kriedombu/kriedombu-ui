// 예제 페이지 form-page(D10 ⑤ — examples/form-page.tsx) — 테스트 몸은 _example.mjs · 이름은 여기 글자 그대로(점검 표가 이름으로 행을 찾는다)
import { frameCheck, jsOffCheck, postCheck, widthCheck } from "./_example.mjs"

export default {
  slug: "example-form-page",
  path: "/examples/form-page",
  tests: {
    "예제 페이지 form-page — 템플릿 하나가 셸 안에 · main 하나 · h1 하나 · 렌더 검사 위반 0":
      frameCheck("form-page"),
    "예제 페이지 form-page — 너비 넷 넘침 0": widthCheck(),
    "예제 페이지 form-page — 자바스크립트 끔 · 서버 그림에 템플릿 · h1 · 링크":
      jsOffCheck("form-page"),
    "예제 페이지 form-page — 자바스크립트 끔 · 폼 제출은 POST · 친 값이 주소에 없음":
      postCheck("form-page"),
  },
}
