// 목 데이터 점검 — 견본 목 데이터가 화면 상태를 모두 내는지, 판정을 계산해 센다 (backlog 13 · B40)
//   1. 생성기와 같은가 — lib/sample/fixtures/build.mjs의 build() 결과 = sample.json(손으로 고치면 실패)
//   2. 무결성 — id 겹침 · 참조 · 진행 중 신청은 단위마다 하나 · 사용 중 단위에 진행 신청 없음 · 날짜 · 등급 규칙
//   3. 판정 — 사용자 × 단위 × 옵션의 신청 판정을 목(lib/mock/service.ts)과 같은 규칙으로 따로 계산해
//      계약(contract/openapi.yaml)의 거절 코드 · 단위 상태 · 신청 상태가 모두 나오는지 센다(계약에 값을 더하면 데이터도 더해야 한다)
//   4. 이야기 — 성공 + 경고(한도 직전) · 한도 · 빈 상태 · 플러스(기한 없음 · 제한) · 곧 끝남 · 한 항목에 단위 상태 셋
// 사용: pnpm check:fixtures (서버 없이 돈다 — gate에 들어 있다). 데이터를 바꾸려면 build.mjs를 고치고 pnpm fixtures:build
// 잎은 자기 목 데이터 · 규칙으로 이 파일을 다시 쓴다(견본 경로 lib/sample은 잎에서 지운다)
import { readFileSync } from "node:fs"

import { build, serialize } from "../lib/sample/fixtures/build.mjs"

const FIXTURE = new URL("../lib/sample/fixtures/sample.json", import.meta.url)
const CONTRACT = new URL("../contract/openapi.yaml", import.meta.url)
const failures = []
const fail = (m) => failures.push(m)

// ── 1. 생성기와 같은가 ──────────────────────────────────────
const text = readFileSync(FIXTURE, "utf8")
if (text !== serialize(build()))
  fail(
    "sample.json이 생성기(build.mjs) 결과와 다르다 — 손으로 고치지 말고 build.mjs를 고친 뒤 pnpm fixtures:build"
  )
const D = JSON.parse(text)
const { settings: S } = D

// ── 계약의 enum — components.schemas.<이름>의 `enum: [a, b]` 한 줄 ──
const contract = readFileSync(CONTRACT, "utf8").split("\n")
function enumOf(name) {
  const start = contract.indexOf(`    ${name}:`)
  if (start < 0) {
    fail(`계약에 스키마 ${name}이 없다`)
    return []
  }
  for (const line of contract.slice(start + 1)) {
    if (/^ {0,4}\S/.test(line)) break // 다음 스키마
    const m = line.match(/^\s+enum:\s*\[(.*)\]\s*$/)
    if (m) return m[1].split(",").map((v) => v.trim())
  }
  fail(`계약 ${name}에서 한 줄 enum을 찾지 못했다`)
  return []
}
const NEED = {
  거절: enumOf("RequestRejectionCode"),
  단위: enumOf("UnitStatus"),
  신청: enumOf("RequestStatus"),
}

// ── 2. 무결성 ───────────────────────────────────────────────
const DAY = 86_400_000
const addDays = (iso, n) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
const byId = (list) => new Map(list.map((x) => [x.id, x]))
for (const key of [
  "locations",
  "categories",
  "users",
  "items",
  "units",
  "requests",
]) {
  const ids = D[key].map((x) => x.id)
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i)
  if (dup.length) fail(`${key} id가 겹친다: ${dup.join(", ")}`)
}
const L = byId(D.locations)
const C = byId(D.categories)
const U = byId(D.users)
const I = byId(D.items)
const N = byId(D.units)
for (const it of D.items)
  if (!C.has(it.categoryId)) fail(`${it.id}: 없는 분류 ${it.categoryId}`)
for (const u of D.units) {
  if (!I.has(u.itemId)) fail(`${u.id}: 없는 항목 ${u.itemId}`)
  if (!L.has(u.locationId)) fail(`${u.id}: 없는 위치 ${u.locationId}`)
}
const active = D.requests.filter((r) => r.status === "active")
for (const r of D.requests) {
  const user = U.get(r.userId)
  const unit = N.get(r.unitId)
  if (!user) fail(`${r.id}: 없는 사용자 ${r.userId}`)
  if (!unit) fail(`${r.id}: 없는 단위 ${r.unitId}`)
  const ends = r.option === "dated" ? addDays(r.createdAt, S.datedDays) : null
  if (r.endsAt !== ends)
    fail(`${r.id}: 끝나는 날 ${r.endsAt} — 기대 ${ends}(만든 날 + 기한 일수)`)
  if (r.status === "active" && r.endsAt && r.endsAt < S.today)
    fail(`${r.id}: 진행 중인데 끝나는 날이 지났다`)
  if (r.status === "expired" && !(r.endsAt && r.endsAt < S.today))
    fail(`${r.id}: 만료인데 끝나는 날이 지나지 않았다`)
  if (user?.tier === "basic" && r.option === "open")
    fail(`${r.id}: 기본 등급의 기한 없음 신청 — 규칙상 생길 수 없다`)
  if (user?.tier === "basic" && unit?.kind === "restricted")
    fail(`${r.id}: 기본 등급의 제한 단위 신청 — 규칙상 생길 수 없다`)
}
for (const u of D.units) {
  const on = active.filter((r) => r.unitId === u.id)
  if (on.length > 1) fail(`${u.id}: 진행 중 신청이 ${on.length}개`)
  if (on.length && u.inUse) fail(`${u.id}: 사용 중인데 진행 중 신청이 있다`)
}
const activeCount = (userId) => active.filter((r) => r.userId === userId).length
for (const user of D.users)
  if (user.tier === "basic" && activeCount(user.id) > S.requestLimit)
    fail(`${user.id}: 진행 ${activeCount(user.id)}개 > 한도 ${S.requestLimit}`)

// ── 3. 판정(목과 같은 규칙) ─────────────────────────────────
const unitStatus = (u) =>
  active.some((r) => r.unitId === u.id)
    ? "requested"
    : u.inUse
      ? "in_use"
      : "available"
function judge(user, unit, option) {
  const basic = user.tier === "basic"
  const r = []
  if (unitStatus(unit) !== "available") r.push("UNIT_NOT_AVAILABLE")
  if (basic && unit.kind === "restricted") r.push("RESTRICTED_FOR_BASIC")
  if (basic && option === "open") r.push("OPTION_NOT_ALLOWED")
  if (basic && activeCount(user.id) >= S.requestLimit)
    r.push("REQUEST_LIMIT_REACHED")
  return r
}
const seen = { 거절: new Set(), 단위: new Set(), 신청: new Set() }
for (const u of D.units) seen.단위.add(unitStatus(u))
for (const r of D.requests) seen.신청.add(r.status)
const rows = []
for (const user of D.users) {
  const reasons = {}
  let allowedDated = 0
  for (const unit of D.units)
    for (const option of ["dated", "open"]) {
      const r = judge(user, unit, option)
      if (!r.length && option === "dated") allowedDated++
      for (const code of r) {
        reasons[code] = (reasons[code] ?? 0) + 1
        seen.거절.add(code)
      }
    }
  rows.push({ user, active: activeCount(user.id), allowedDated, reasons })
}
for (const [kind, need] of Object.entries(NEED)) {
  const miss = need.filter((v) => !seen[kind].has(v))
  if (miss.length)
    fail(`${kind} 값이 화면에 안 나온다(계약에는 있음): ${miss.join(", ")}`)
}

// ── 4. 이야기 ───────────────────────────────────────────────
const tomorrow = addDays(S.today, 1)
const stories = {
  "성공 + 경고 — 한도 직전 사용자가 신청할 단위가 있다": rows.some(
    (x) =>
      x.user.tier === "basic" &&
      x.active === S.requestLimit - 1 &&
      x.allowedDated > 0
  ),
  "한도 — 진행 중 신청이 한도인 기본 등급 사용자": rows.some(
    (x) => x.user.tier === "basic" && x.active === S.requestLimit
  ),
  "빈 상태 — 신청이 하나도 없는 사용자": D.users.some(
    (u) => !D.requests.some((r) => r.userId === u.id)
  ),
  "플러스 — 기한 없음 · 제한 단위로 진행 중": D.users.some(
    (u) =>
      u.tier === "plus" &&
      active.some((r) => r.userId === u.id && r.option === "open") &&
      active.some(
        (r) => r.userId === u.id && N.get(r.unitId)?.kind === "restricted"
      )
  ),
  "종료 임박 — 내일 끝나는 진행 중 신청": active.some(
    (r) => r.endsAt === tomorrow
  ),
  "한 항목에 단위 상태 셋 + 제한 단위 — 상세 화면 하나로 다 보인다":
    D.items.some((it) => {
      const own = D.units.filter((u) => u.itemId === it.id)
      return (
        NEED.단위.every((s) => own.some((u) => unitStatus(u) === s)) &&
        own.some((u) => u.kind === "restricted")
      )
    }),
}
for (const [name, ok] of Object.entries(stories))
  if (!ok) fail(`이야기가 없다: ${name}`)

// ── 출력 ───────────────────────────────────────────────────
for (const x of rows)
  console.log(
    `${x.user.name}(${x.user.id}) ${x.user.tier} · 진행 ${x.active} · 신청 가능 ${x.allowedDated} · ` +
      (Object.entries(x.reasons)
        .map(([c, n]) => `${c} ${n}`)
        .join(" · ") || "거절 없음")
  )
if (failures.length) {
  console.error(
    `목 데이터 점검 실패 ${failures.length}건\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
const count = (k) => `${seen[k].size}/${NEED[k].length}`
console.log(
  `목 데이터 점검 통과 — 거절 코드 ${count("거절")} · 단위 상태 ${count("단위")} · 신청 상태 ${count("신청")} · 이야기 ${Object.keys(stories).length} · 사용자 ${D.users.length} · 단위 ${D.units.length}`
)
