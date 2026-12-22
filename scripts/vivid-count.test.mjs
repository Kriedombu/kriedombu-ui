// scripts/lib/vivid-count.mjs — check:accent-area 면적 셈
// ① 옛 꼴(화소 × 색 이중 반복 · 채널마다 ±2 · 한 화소는 한 번만)과 같은 수 ② 시간이 색 수에 비례하지 않음
//   (옛 꼴은 색이 늘면 화소마다 도는 수가 늘어 긴 페이지 하나가 시간 제한을 넘었다 — data-table 1,000행 데모)
import assert from "node:assert/strict"
import { test } from "node:test"

import { countVivid } from "./lib/vivid-count.mjs"

const hex = (r, g, b) =>
  "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")

function naive(d, colors, tol) {
  const want = colors.map((h) =>
    [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  )
  let hit = 0
  for (let i = 0; i < d.length; i += 4)
    for (const [r, g, b] of want)
      if (
        Math.abs(d[i] - r) <= tol &&
        Math.abs(d[i + 1] - g) <= tol &&
        Math.abs(d[i + 2] - b) <= tol
      ) {
        hit++
        break
      }
  return hit
}

// 결정적 의사 난수(돌릴 때마다 같은 입력)
function rand(seed) {
  let s = seed >>> 0
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32
}

test("옛 꼴과 같은 수 — 경계(±2 안 · ±3 밖) · 0과 255 가장자리 · 겹친 색", () => {
  const colors = ["#0059d6", "#0058d4", "#e5484d", "#000000", "#ffffff"]
  const next = rand(7)
  const px = []
  for (const h of colors) {
    const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
    for (const dv of [-3, -2, -1, 0, 1, 2, 3])
      for (const ch of [0, 1, 2]) {
        const p = [...c]
        p[ch] = Math.min(255, Math.max(0, p[ch] + dv))
        px.push(p)
      }
  }
  for (let i = 0; i < 20000; i++)
    px.push([0, 0, 0].map(() => Math.floor(next() * 256)))
  const d = new Uint8ClampedArray(px.length * 4)
  px.forEach((p, i) => d.set([...p, 255], i * 4))
  assert.equal(countVivid(d, colors, 2), naive(d, colors, 2))
  assert.equal(countVivid(d, [], 2), 0)
})

test("시간이 색 수에 비례하지 않음 — 1280 × 8000 화소에서 색 40개가 색 1개의 3배 안", () => {
  const w = 1280
  const h = 8000
  const d = new Uint8ClampedArray(w * h * 4).fill(250)
  const many = Array.from({ length: 40 }, (_, i) => hex(i * 5, 40 + i, 200 - i))
  const time = (colors) => {
    const t = performance.now()
    countVivid(d, colors, 2)
    return performance.now() - t
  }
  time(many) // 덥히기
  const one = Math.min(time(many.slice(0, 1)), time(many.slice(0, 1)))
  const forty = Math.min(time(many), time(many))
  assert.ok(
    forty < one * 3 + 50,
    `색 1개 ${one.toFixed(0)}ms · 40개 ${forty.toFixed(0)}ms — 화소마다 색을 도는 꼴로 보임`
  )
})
