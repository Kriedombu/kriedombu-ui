// 컴포넌트 표 덮음 검사(정적) — 컴포넌트 목차(app/(kui)/parts/_registry)에 오른 컴포넌트 페이지마다 브라우저 단계가 읽는 표에 항목이 있는가
//   ① 판정 표(docs/판정-표.json) — 행 형식 · 컴포넌트 페이지마다 종류 넷(가장자리 · 동시 요청 · 시간 · 기준 주소 — 해당 없으면 「해당없음」 행).
//      tests/judgement.mjs의 checkShape 그대로(check:judgement가 브라우저를 띄우기 전에 보는 것과 같은 함수)
//   ② 스크린샷 비교 기준(research/기준-이미지/기준.sha256.json) — 컴포넌트 페이지마다 요소 스크린샷 한 장 이상(폴더 <번호>-<slug>/ — folderOf)
// 이유: 둘 다 브라우저 단계(check:judgement · check:visual)에서야 실패가 됐다 — 2026-12-01 D1 끝 전체 실행 1회에서 121 CodeBlock(D4)이
//   판정 표 행 없이 들어와 judgement 첫 샤드가 형식 실패(D4 커밋의 정적 단계는 통과). 새 컴포넌트를 레지스트리에 올린 커밋의 정적 단계에서 막는다
// ②는 기준을 만들지 않는다 — 없으면 사람이 그림을 보고 pnpm visual:approve(05 · D3)
import { readFileSync } from "node:fs"
import path from "node:path"

import { checkShape, loadTable } from "../tests/judgement.mjs"
import { parts } from "./lib/paths.mjs"
import { folderOf, SHA_FILE } from "./lib/visual.mjs"

const all = parts()
if (!all.length) throw new Error("컴포넌트 목록을 읽지 못함 — 0페이지")
const slugs = all.map((p) => p.slug)
const errors = []

// ① 판정 표
const table = loadTable()
for (const e of checkShape(table, slugs)) errors.push(`판정 표 — ${e}`)

// ② 스크린샷 비교 기준
const base = JSON.parse(readFileSync(SHA_FILE, "utf8"))
const folders = new Set(
  Object.keys(base.그림 ?? {}).map((k) => k.split("/")[0])
)
if (!folders.size)
  errors.push(`그림 기준 — ${path.basename(SHA_FILE)}에 그림 0장`)
for (const p of all)
  if (!folders.has(folderOf(p.no, p.slug)))
    errors.push(
      `그림 기준 — ${folderOf(p.no, p.slug)} 조각 0장(사람이 그림을 보고 pnpm visual:approve)`
    )

if (errors.length) {
  console.error(
    `컴포넌트 표 덮음 검사 실패 ${errors.length}건\n- ${errors.slice(0, 40).join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `컴포넌트 표 덮음 검사 통과 — 컴포넌트 페이지 ${slugs.length} · 판정 표 ${table.줄.length}행(페이지마다 종류 넷) · 그림 기준 ${folders.size}페이지`
)
