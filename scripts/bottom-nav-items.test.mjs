// 123 BottomNav 항목 수 약속(components/nav/bottom-nav-items.ts) — 셋 미만 · 다섯 초과는 개발 때 던진다
// 브라우저 테스트(tests/parts/bottom-nav.mjs)은 검토 빌드(운영)에서 돌아 개발 오류가 나오지 않는다 — 조건은 여기서 검사한다
import assert from "node:assert/strict"
import { test } from "node:test"

import {
  BOTTOM_NAV_MAX,
  BOTTOM_NAV_MIN,
  bottomNavCountError,
} from "../components/nav/bottom-nav-items.ts"

test("셋에서 다섯 — 오류 없음", () => {
  assert.equal(BOTTOM_NAV_MIN, 3)
  assert.equal(BOTTOM_NAV_MAX, 5)
  for (const n of [3, 4, 5]) assert.equal(bottomNavCountError(n), null, `${n}`)
})

test("셋 미만 — 탭을 쓰라는 오류", () => {
  for (const n of [0, 1, 2]) {
    const e = bottomNavCountError(n)
    assert.ok(e?.includes("3개 이상"), `${n}: ${e}`)
    assert.ok(e?.includes("StatusTabs"), `${n}: ${e}`)
  }
})

test("다섯 초과 — 드로어 메뉴로 보내는 오류", () => {
  for (const n of [6, 9]) {
    const e = bottomNavCountError(n)
    assert.ok(e?.includes("5개 이하"), `${n}: ${e}`)
    assert.ok(e?.includes("드로어"), `${n}: ${e}`)
  }
})
