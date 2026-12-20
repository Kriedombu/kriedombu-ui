// 컴포지션 검사 데이터 만들기(D10 ②) — 계약(contract/openapi.yaml)과 컴포넌트 원본(components/)에서 components/lint/kui-names.json을 쓴다.
// 린트 규칙(kriedombu-ui/eslint) · 렌더 검사(kriedombu-ui/testing) · bin `check`가 이 JSON 하나를 읽는다(패키지에는 dist/lint/kui-names.json으로 — pkg-build가 JSON을 그대로 옮김).
// 컴포지션 측정기(scripts/measure-assembly.mjs)는 같은 판정 함수(components/lint/assembly.ts)에 계약을 직접 준다 — 이름이 같은 곳에서 나온다
//   components  계약 x-kui.entries의 컴포넌트 이름(모든 진입점)
//   roles       계약 x-kui-tokens.roles.names(색 역할)
//   slots       components/의 data-slot 이름(domProps(…, "이름") · data-slot="이름" · slot="이름") — 오버라이드 검사 라 · 마
//   surfaces    서피스 컴포넌트 → 루트 슬롯 이름(assembly.ts SURFACE_SUFFIX · NOT_SURFACE · slotOf) — 슬롯 이름이 slots에 없으면 실패
//   shadows     테마 그림자 이름(--shadow-이름 — HeroUI 테마 · components/styles). Tailwind 4는 `shadow-이름`을 이 이름이면 그림자로 읽는다 — 색 역할과 겹쳐도(surface) 그림자(D10 F1)
//   placement   컴포지션 필드(assembly-fields.ts)의 allowedIn · mustNotContain을 슬롯 이름으로 편 것(D10 ⑤ — 렌더 검사 ⑤가 읽음).
//               그룹 @frame · @page는 원소의 슬롯으로, @templates(앱 코드가 그리지 않음 — 린트 담당) · @surface(서피스 겹침 — ①이 따로 계산)는 뺀다
// 검사: REPLACES · NOT_SURFACE · PLAIN_PARTS의 이름이 계약에 있다(없는 이름을 안내하지 않게)
// 사용: pnpm lint-data(다시 씀) · pnpm check:kit의 첫 줄 `node scripts/lint-data.mjs --check`(어긋나면 1)
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { ASSEMBLY_FIELDS } from "../components/lint/assembly-fields.ts"
import {
  NOT_SURFACE,
  PLAIN_PARTS,
  REPLACES,
  slotOf,
  surfacesOf,
  OVERLAY_SURFACES,
} from "../components/lint/assembly.ts"
import { read, walk } from "./lib/css-walk.mjs"
import { entries, roles } from "./lib/contract-read.mjs"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const OUT = path.join(root, "components/lint/kui-names.json")
const fail = []

const kinds = new Map()
const E = entries(kinds)
const all = new Set(Object.values(E).flatMap((s) => [...s]))
const components = [...kinds]
  .filter(([, k]) => k === "components")
  .map(([n]) => n)
  .sort()
const slots = new Set()
for (const f of walk(path.join(root, "components"), /\.(tsx|ts)$/)) {
  if (/components\/(lint|testing)\//.test(f)) continue
  const t = read(f)
  for (const m of t.matchAll(
    /(?:data-slot[=:]\s*\{?\s*|domProps\([^,()]*,\s*|\bslot\s*=\s*\{?\s*)["'`]([\w-]+)["'`]/g
  ))
    slots.add(m[1])
}
const overlays = {}
for (const n of OVERLAY_SURFACES) {
  const s = slotOf(n)
  if (!all.has(n)) fail.push(`창 서피스 ${n}이 계약에 없다(OVERLAY_SURFACES)`)
  if (!slots.has(s))
    fail.push(`창 서피스 ${n}의 슬롯 이름 ${s}가 components/에 없다`)
  overlays[n] = s
}
const surfaces = {}
for (const n of surfacesOf(components)) {
  const s = slotOf(n)
  if (!slots.has(s))
    fail.push(
      `서피스 컴포넌트 ${n}의 슬롯 이름 ${s}가 components/에 없다(domProps(…, "${s}"))`
    )
  surfaces[n] = s
}
for (const [h, targets] of Object.entries(REPLACES))
  for (const t of targets)
    if (!all.has(t)) fail.push(`REPLACES ${h} → ${t}가 계약에 없다`)
for (const n of [...Object.keys(NOT_SURFACE), ...PLAIN_PARTS])
  if (!all.has(n)) fail.push(`${n}이 계약에 없다(NOT_SURFACE · PLAIN_PARTS)`)

// shadows — 테마 그림자 이름. HeroUI 테마 파일이 없거나 읽은 수가 0이면 실패(형식이 바뀌면 판정이 헛돌지 않게)
const shadows = new Set()
const shadowFiles = [
  path.join(root, "node_modules/@heroui/styles/dist/themes/shared/theme.css"),
  ...walk(path.join(root, "components/styles"), /\.css$/),
]
for (const f of shadowFiles) {
  let t = ""
  try {
    t = read(f)
  } catch {
    fail.push(`그림자 이름을 읽을 파일이 없다: ${relPath(root, f)}`)
  }
  for (const m of t.matchAll(/--shadow-([a-z0-9][\w-]*)\s*:/g))
    shadows.add(m[1])
}
if (!shadows.size)
  fail.push("테마 그림자 이름(--shadow-*)을 하나도 읽지 못했다")

// placement — 컴포넌트 이름 · 그룹 → 슬롯 이름
const slotOfPart = (n) => ASSEMBLY_FIELDS[n]?.slot ?? slotOf(n)
const groupMembers = (g) =>
  Object.entries(ASSEMBLY_FIELDS)
    .filter(([, f]) => `@${f.template}` === g)
    .map(([n]) => n)
const toSlots = (list, who) =>
  [
    ...new Set(
      (list ?? [])
        .filter((x) => x !== "@templates" && x !== "@surface")
        .flatMap((x) => {
          const names = x.startsWith("@") ? groupMembers(x) : [x]
          if (!names.length) fail.push(`${who} — 그룹 ${x}에 원소가 없다`)
          for (const n of names)
            if (!all.has(n)) fail.push(`${who} — ${n}이 계약에 없다`)
          return names.map(slotOfPart)
        })
    ),
  ].sort()
const placement = {}
for (const [n, f] of Object.entries(ASSEMBLY_FIELDS).sort(([a], [b]) =>
  a < b ? -1 : 1
)) {
  const allowedIn = toSlots(f.allowedIn, `${n} allowedIn`)
  const mustNotContain = toSlots(f.mustNotContain, `${n} mustNotContain`)
  if (!allowedIn.length && !mustNotContain.length) continue
  const s = slotOfPart(n)
  if (!slots.has(s))
    fail.push(`컴포지션 필드 ${n}의 슬롯 이름 ${s}가 components/에 없다`)
  for (const x of [...allowedIn, ...mustNotContain])
    if (!slots.has(x))
      fail.push(`컴포지션 필드 ${n} — 슬롯 이름 ${x}가 components/에 없다`)
  const row = (placement[s] ??= {
    names: [],
    allowedIn: [],
    mustNotContain: [],
  })
  row.names.push(n)
  row.allowedIn = [...new Set([...row.allowedIn, ...allowedIn])].sort()
  row.mustNotContain = [
    ...new Set([...row.mustNotContain, ...mustNotContain]),
  ].sort()
}

const json = {
  $comment:
    "만들어진 파일 — pnpm lint-data(계약 contract/openapi.yaml · components/의 data-slot). 손으로 고치지 않는다",
  components,
  roles: [...roles()].sort(),
  slots: [...slots].sort(),
  shadows: [...shadows].sort(),
  surfaces,
  overlays,
  placement,
}
const text = JSON.stringify(json, null, 2) + "\n"
if (process.argv.includes("--check")) {
  let now = ""
  try {
    now = readFileSync(OUT, "utf8")
  } catch {}
  if (now !== text)
    fail.push(
      "components/lint/kui-names.json이 계약 · 원본과 다르다 — pnpm lint-data"
    )
} else writeFileSync(OUT, text)

if (fail.length) {
  console.error(
    `컴포지션 검사 자료 실패 ${fail.length}건\n- ${fail.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `컴포지션 검사 데이터 ${process.argv.includes("--check") ? "같음" : "씀"} — 컴포넌트 ${components.length} · 역할 ${json.roles.length} · 슬롯 ${json.slots.length} · 그림자 ${json.shadows.length} · 서피스 ${Object.keys(surfaces).length} · 위치 규칙 ${Object.keys(placement).length}`
)
