// 컴포넌트 상세(설계 5절)의 재료 — 명세 절 · 매니페스트 속성 · 예제 원본. 서버에서만(빌드 때 파일을 읽음)
// 시안 생성기(research/쇼케이스-설계/시안/만들기.mjs)의 spec() · ROLE · descOf를 앱으로 옮긴 것 — 시안과 같은 규칙
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"

import type { Part } from "../(kui)/parts/registry"
import type { Manifest } from "./manifest"

const ROOT = process.cwd()
const SPEC_DIR = path.join(ROOT, "docs/명세")

type Meaning = { mean: string; def: string; group?: string }
export type Spec = {
  file: string
  meaning: Record<string, Meaning>
  /** 키보드 표 [키, 하는 일] */
  keys: string[][]
  keyNote: string
  a11y: string
  tests: string
  focus: string
}

const EMPTY: Spec = {
  file: "",
  meaning: {},
  keys: [],
  keyNote: "",
  a11y: "",
  tests: "",
  focus: "",
}

/** 명세의 그 컴포넌트 절(「### <no> 」) — 속성 표의 뜻 · 키보드 표 · 접근성 · 테스트 줄 */
export function specOf(p: Part): Spec {
  for (const f of readdirSync(SPEC_DIR).filter((f) => f.endsWith(".md"))) {
    const src = readFileSync(path.join(SPEC_DIR, f), "utf8")
    const at = src.search(new RegExp(`^### ${p.no} `, "m"))
    if (at < 0) continue
    const rest = src.slice(at + 4)
    const end = rest.search(/^### /m)
    const body = end > 0 ? rest.slice(0, end) : rest
    const table = (re: RegExp) => {
      const m = body.match(re)
      return m
        ? m[1]
            .trim()
            .split("\n")
            .slice(2)
            .map((l) =>
              l
                .split(/(?<!\\)\|/)
                .slice(1, -1)
                .map((c) => c.trim().replace(/\\\|/g, "|"))
            )
        : []
    }
    const meaning: Record<string, Meaning> = {}
    const clean = (t: string) => t.replace(/\s*\[만든\s쪽[^\]]*\]/g, "").trim()
    for (const [names, , def, mean] of table(
      /- 속성:\s*\n\n((?:\|[^\n]*\n)+)/
    )) {
      const ns = [...names.matchAll(/`([^`]+)`/g)].map((x) => x[1])
      // 이름 셋 이상을 한 줄에 묶은 행(react-aria에서 받은 속성 묶음)의 「뜻」은 속성 하나의 설명이 아니다 — 묶음 표시만(설계 5-3)
      const defs =
        ns.length === 2 && def.includes(" · ") ? def.split(" · ") : null
      ns.forEach(
        (n, i) =>
          (meaning[n] =
            ns.length > 2
              ? { mean: "", def, group: clean(mean) }
              : { mean: clean(mean), def: defs ? defs[i] : def })
      )
    }
    const common = /포커스 공통 가-8/.test(body)
      ? (readFileSync(path.join(SPEC_DIR, "00-공통.md"), "utf8").match(
          /^- (포커스 링: [^\n]*)/m
        )?.[1] ?? "")
      : ""
    return {
      file: f,
      meaning,
      keys: table(/- 키보드[^\n]*\n\n((?:\|[^\n]*\n)+)/),
      keyNote: body.match(/^- 키보드: ([^\n]*)/m)?.[1] ?? "",
      a11y: body.match(/^- 접근성: ([^\n]*)/m)?.[1] ?? "",
      tests: body.match(/^- 테스트: ([^\n]*)/m)?.[1] ?? "",
      focus: common,
    }
  }
  return EMPTY
}

type ManifestPropValue = {
  required?: boolean
  tsType?: { name?: string }
  description?: string
  defaultValue?: { value?: string }
}

export type ApiRow = {
  id: string
  name: string
  required: boolean
  type: string
  def?: string
  /** [설명, 출처] — 없으면 null */
  desc: [string, string] | null
  /** 설명이 없을 때 채울 우선순위(설계 11절) */
  prio: string
  /** 명세 묶음 줄(이름 셋 이상) */
  group?: string
}
export type ApiGroup = { name: string; hint: string; rows: ApiRow[] }

/** 역할 묶음(설계 5-3) — 위에서부터 처음 맞는 것 */
const ROLE: [string, string, (k: string) => boolean][] = [
  [
    "내용",
    "보이는 것",
    (k) =>
      /^(children|startIcon|endIcon|labels|icon|title|description)$/.test(k),
  ],
  [
    "모양",
    "강조 · 크기 · 너비",
    (k) => /^(variant|tone|size|fullWidth|layout|align)$/.test(k),
  ],
  [
    "상태",
    "처리 중 · 비활성",
    (k) =>
      /^(is[A-Z]\w*|pendingLabel|showPendingLabel|spinnerPlacement)$/.test(k),
  ],
  [
    "동작 · 폼",
    "누를 때 · 폼 제출",
    (k) => /^(on[A-Z]\w*|type|form|formAction|name|value|href)$/.test(k),
  ],
  [
    "접근성 · 포커스",
    "읽히는 이름 · 첫 포커스",
    (k) => /^(aria-.*|autoFocus|tabIndex|label)$/.test(k),
  ],
  ["내부", "보통 쓰지 않음", () => true],
]

const prioOf = (k: string, v: ManifestPropValue) =>
  /^(id|ref|slot|className|style)$/.test(k)
    ? "P4"
    : /^(aria-|autoFocus|tabIndex)/.test(k)
      ? "P3"
      : v.required || /^(children|onPress|variant)$/.test(k)
        ? "P1"
        : "P2"

const SPEC_SRC = "명세(내부 글 — 다듬을 것)"

/** API 표 — 설명은 명세 속성 표 「뜻」 → 매니페스트(원본 JSDoc을 읽어 넣은 것 — 결정 213) 순. 없으면 「설명 없음 · P」 */
export function apiOf(m: Manifest | undefined, sp: Spec) {
  const props = Object.entries(
    (m?.props ?? {}) as Record<string, ManifestPropValue>
  )
  const descOf = (k: string, v: ManifestPropValue): [string, string] | null => {
    const s = sp.meaning[k]
    if (s?.mean && !/^공통 /.test(s.mean) && s.mean !== "—")
      return [s.mean, SPEC_SRC]
    if (v.description) return [v.description, "매니페스트"]
    if (s?.mean) return [s.mean, "명세"]
    return null
  }
  const rows: ApiRow[] = props.map(([k, v]) => {
    const def = v.defaultValue?.value ?? sp.meaning[k]?.def
    return {
      // 표 행 키 — 열 키(이름 · 설명 · 형)와 한 컬렉션을 나눠 쓰므로 겹치지 않게 접두(react-aria 컬렉션 키는 표 안에서 하나 — 속성 type · name이 열 id와 겹쳐 열이 0개가 된 적 있음)
      id: `prop-${k}`,
      name: k,
      required: !!v.required,
      type: v.tsType?.name ?? "",
      def: def && def !== "없음" && def !== "—" ? def : undefined,
      desc: descOf(k, v),
      prio: prioOf(k, v),
      group: sp.meaning[k]?.group,
    }
  })
  const groups: ApiGroup[] = ROLE.map(([name, hint]) => ({
    name,
    hint,
    rows: rows.filter((r) => ROLE.find(([, , g]) => g(r.name))?.[0] === name),
  })).filter((g) => g.rows.length > 0)
  return {
    count: rows.length,
    blanks: rows.filter((r) => !r.desc).length,
    passthrough: ((m as { passthrough?: string[] } | undefined)?.passthrough ??
      []) as string[],
    groups,
  }
}

export type Example = {
  id: string
  title: string
  desc: string
  /** 원본 글(머리 주석 · frame 줄을 뺀 것 — 그대로 복사해 쓰는 코드) */
  code: string
}

/** 예제 놓는 순서(설계 5-2) — 없으면 overview 먼저 · 나머지 파일 이름 순 */
const EXAMPLE_ORDER: Record<string, string[]> = {
  button: [
    "overview",
    "form-actions",
    "variants",
    "danger",
    "pending",
    "toolbar",
    "full-width",
    "labels",
  ],
}

/** 예제 원본(app/_showcase/pv/ex/<slug>/*.tsx — 머리 주석 「제목 — 설명」) */
export function examplesOf(slug: string): Example[] {
  const dir = path.join(ROOT, "app/_showcase/pv/ex", slug)
  if (!existsSync(dir)) return []
  const ids = readdirSync(dir)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.replace(/\.tsx$/, ""))
  const order = EXAMPLE_ORDER[slug]
  ids.sort((a, b) =>
    order
      ? order.indexOf(a) - order.indexOf(b)
      : a === "overview"
        ? -1
        : b === "overview"
          ? 1
          : a.localeCompare(b)
  )
  return ids.map((id) => {
    const src = readFileSync(path.join(dir, `${id}.tsx`), "utf8")
    const head = src.match(/^\/\/ (.+)$/m)?.[1] ?? id
    const [title, ...rest] = head.split(" — ")
    const code = src
      .replace(/^"use client"\n/, "")
      .replace(/^\/\/ .+\n/, "")
      .replace(/^export const frame = .+\n\n?/m, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
    return { id, title, desc: rest.join(" — "), code }
  })
}
