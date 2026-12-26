// 50 ProductCard 이미지 영역 비율 계산(components/card/product-ratio.ts · 결정 161 G10 — 판정 G10-1 … G10-6)
// 브라우저 테스트(tests/parts/product-card.mjs)은 검토 빌드(운영)에서 돌아 개발 경고가 나오지 않는다 — 경고 조건은 여기서 검사한다
import assert from "node:assert/strict"
import { test } from "node:test"

import {
  frameRatio,
  gridRatioWarning,
  mediaRatioWarning,
} from "../components/card/product-ratio.ts"

const V = "vertical"
const H = "horizontal"
const RATIOS = ["1:1", "4:5", "2:3", "3:4", "4:3", "16:9", "16:10"]

test("G10-3 아무도 적지 않으면 1:1 — 그리드 밖 · 두 형태", () => {
  assert.equal(frameRatio({ orientation: V, grid: null }), "1:1")
  assert.equal(frameRatio({ orientation: H, grid: null }), "1:1")
})

test("G10-1 · 2 세로 이미지 영역은 그리드 비율 일곱을 그대로", () => {
  for (const r of RATIOS)
    assert.equal(frameRatio({ orientation: V, grid: r }), r, r)
})

test("G10-1 그리드 밖 카드는 카드 ratio(옛 photo.ratio는 0.8.0에서 제거)", () => {
  assert.equal(frameRatio({ orientation: V, grid: null, card: "2:3" }), "2:3")
  assert.equal(frameRatio({ orientation: V, grid: null }), "1:1")
})

test("G10-1 그리드 안에서는 그리드가 이김 · 다르게 적으면 경고 · 같으면 조용함", () => {
  const i = { orientation: V, grid: "2:3", card: "1:1" }
  assert.equal(frameRatio(i), "2:3")
  assert.match(gridRatioWarning(i), /「1:1」이 그리드 비율 「2:3」/)
  assert.equal(
    gridRatioWarning({ orientation: V, grid: "2:3", card: "2:3" }),
    null
  )
  assert.equal(gridRatioWarning({ orientation: V, grid: "2:3" }), null)
  assert.equal(
    gridRatioWarning({ orientation: V, grid: null, card: "4:3" }),
    null
  )
})

test("G10-6 가로 형태는 그리드 비율을 따르지 않음 · 경고 없음", () => {
  assert.equal(frameRatio({ orientation: H, grid: "2:3" }), "1:1")
  assert.equal(frameRatio({ orientation: H, grid: "2:3", card: "4:5" }), "4:5")
  assert.equal(
    gridRatioWarning({ orientation: H, grid: "2:3", card: "1:1" }),
    null
  )
})

test("G10-5 넣은 그림 비율이 이미지 영역과 다르면 경고(이미지 영역이 이김) · 같거나 fill · 안 이미지 영역이 없으면 조용함", () => {
  assert.match(
    mediaRatioWarning("1:1", "16:9"),
    /「16:9」이 이미지 영역 비율 「1:1」/
  )
  assert.equal(mediaRatioWarning("2:3", "2:3"), null)
  assert.equal(mediaRatioWarning("2:3", "fill"), null)
  assert.equal(mediaRatioWarning("2:3", null), null)
  assert.equal(mediaRatioWarning("2:3", undefined), null)
})
