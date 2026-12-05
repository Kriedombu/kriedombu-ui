// 게이트 실행기 계획 시험(결정 136 · 133) — 단계는 package.json gate에서 · 몫을 합치면 게이트 그대로
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { test } from "node:test"

import { gateStages, plan, treePrint } from "./gate-run.mjs"

const stages = gateStages()
const ENGINES = ["chromium", "firefox", "webkit"]
const engOf = (r) => (r.env.ENGINES ?? ENGINES.join(",")).split(",")

test("단계 = package.json gate 그대로(all)", () => {
  assert.deepEqual(
    plan("all").map((r) => r.stage),
    stages
  )
  assert.ok(stages.length >= 40)
})

// 커밋 전 검사(gate:fast) = 게이트의 정적 단계(build:review 앞) 전부 — 사람 승인을 기다리는 것만 뺌.
// 정적 검사가 게이트에만 있으면 커밋 전에 돌지 않아 두 시간 한 바퀴 뒤에야 걸린다(8eda2b7 check:checklist · ae6ca8c check:terms — 결정 140)
const NOT_FAST = {
  "check:part-tables":
    "그림 기준 조각 — 사람이 visual:approve하기 전까지 빨강(새 조각이 있는 동안 커밋을 막지 않게)",
}
test("gate:fast = 게이트 정적 단계 − 사람 승인 대기(NOT_FAST)", () => {
  const first = stages.indexOf("build:review")
  const want = stages.slice(0, first).filter((s) => !(s in NOT_FAST))
  assert.deepEqual(gateStages(undefined, "gate:fast"), want)
  for (const s of Object.keys(NOT_FAST))
    assert.ok(
      stages.slice(0, first).includes(s),
      `NOT_FAST ${s} — 게이트 정적 단계에 없음`
    )
})

test("mac ∪ deck = all — 단계마다 엔진을 합치면 세 엔진 · 겹침 없음", () => {
  const mac = plan("mac")
  const deck = plan("deck")
  assert.deepEqual(
    mac.map((r) => r.stage),
    stages
  )
  for (const d of deck) assert.ok(stages.includes(d.stage), d.stage)
  for (const s of stages) {
    const m = mac.find((r) => r.stage === s)
    const d = deck.find((r) => r.stage === s)
    if (!d || !d.env.ENGINES) {
      assert.deepEqual(m.env, {}, `${s} — 맥이 다 돎`)
      continue
    }
    const both = [...engOf(m), ...engOf(d)]
    assert.deepEqual([...both].sort(), [...ENGINES].sort(), s)
  }
})

test("deck — 그림 비교 없음 · 사슬(build:review · pkg:app)이 잴 단계보다 앞", () => {
  const deck = plan("deck").map((r) => r.stage)
  assert.ok(!deck.includes("check:visual"))
  assert.ok(deck.indexOf("build:review") < deck.indexOf("check:parts"))
  assert.ok(deck.indexOf("pkg:app") < deck.indexOf("check:judgement"))
})

test("정적은 함께(build:review 앞) · check:pkg만 홀로 · 나머지는 차례", () => {
  const all = plan("all")
  const first = stages.indexOf("build:review")
  for (const [i, r] of all.entries())
    assert.equal(
      r.group,
      i < first ? (r.stage === "check:pkg" ? "solo" : "static") : "seq",
      r.stage
    )
})

test("이어 돌기 지문 — 커밋 전 파일 · 새 파일이 바뀌면 달라지고 되돌리면 같아짐", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "gate-run-"))
  try {
    const git = (...a) =>
      assert.equal(spawnSync("git", a, { cwd: dir }).status, 0, a.join(" "))
    git("init", "-q")
    writeFileSync(path.join(dir, "a.md"), "137\n")
    git("add", "a.md")
    git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "a")
    const clean = treePrint(dir)
    writeFileSync(path.join(dir, "a.md"), "136\n")
    const edited = treePrint(dir)
    assert.notEqual(edited, clean)
    writeFileSync(path.join(dir, "b.md"), "x")
    assert.notEqual(treePrint(dir), edited)
    writeFileSync(path.join(dir, "b.md"), "y")
    const changedNew = treePrint(dir)
    rmSync(path.join(dir, "b.md"))
    assert.notEqual(changedNew, edited)
    writeFileSync(path.join(dir, "a.md"), "137\n")
    assert.equal(treePrint(dir), clean)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
