// 용어 바꾸기 도구(scripts/terms-rewrite.mjs)의 낱말 경계 · 조사 — 기계 변경이 합성어 안까지 바꾼 오변환
// (머리글자 → 헤더자 · 글쇠판 → 키버전 · 글자 → 텍스트자)과 서술격 조사 「이」가 빠진 것(단추면 → 버튼면)이 다시 생기지 않게
import assert from "node:assert/strict"
import { test } from "node:test"

import { rewrite } from "./terms-rewrite.mjs"

const run = (text) => rewrite("components/x.md", text, [])

test("합성어 안은 바꾸지 않음 — 앞 · 뒤가 같은 낱말의 한글", () => {
  assert.equal(run("머리글자 두 개"), "머리글자 두 개")
  assert.equal(run("글쇠판이 올라오면"), "글쇠판이 올라오면")
  assert.equal(run("큰 값 글자 20"), "큰 값 글자 20")
  assert.equal(run("틀릴 때 측정한 값"), "틀릴 때 측정한 값")
})

test("낱말이면 바꾸고 조사를 새 말 받침에 맞춤", () => {
  assert.equal(run("부품을 고릅니다"), "컴포넌트를 고릅니다")
  assert.equal(run("단추가 둘"), "버튼이 둘")
})

test("흔한 접미사 · 어미는 같은 낱말 — 바꿈", () => {
  assert.equal(run("시험용 데이터"), "테스트용 데이터")
  assert.equal(run("부품별 표"), "컴포넌트별 표")
  assert.equal(run("견본대로 그림"), "데모대로 그림")
})

test("서술격 조사 「이」 — 받침 없는 옛 말 뒤에서 빠진 것을 되살림", () => {
  assert.equal(run("단추면 누릅니다"), "버튼이면 누릅니다")
  assert.equal(run("그것은 단추다."), "그것은 버튼이다.")
})

test("경로 · 파일 이름 안 합성어는 이름이라 바꿈(파일 이름 변경과 짝)", () => {
  assert.equal(
    run("판정은 docs/W2-부품판정.json 에"),
    "판정은 docs/W2-컴포넌트판정.json 에"
  )
  // 경로 꼴이어도 앞이 한글이면 같은 낱말 안 — 크롬/웹킷/파이어폭스 · 되풀이(button.css
  assert.equal(run("크롬/웹킷/파이어폭스"), "크롬/웹킷/파이어폭스")
  assert.equal(run("되풀이(button.css 값)"), "되풀이(button.css 값)")
  assert.equal(run("자료는 docs/낡은부품.md 에"), "자료는 docs/낡은부품.md 에")
})
