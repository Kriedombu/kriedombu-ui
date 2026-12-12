// 계약(contract/openapi.yaml)의 x-kui · x-kui-tokens를 글에서 읽는다 — pnpm contract:kui가 쓰는 형식(들여쓰기 고정)만 안다.
// YAML 해석기를 직접 의존으로 두지 않으려고 이 형식만 읽는다. 읽은 수가 0이면 던진다(형식이 바뀌면 검사가 헛돌지 않게)
//   entries(kinds?): { "kriedombu-ui": Set(이름), "kriedombu-ui/next": …, "kriedombu-ui/styles.css": Set() … } — 진입점 → 내보내는 이름
//                    (Map을 주면 이름 → components · hooks · functions · values · types를 채운다)
//   members(): { 이름 → { kind: "components" | "hooks" | "functions", entry, source, attributes: Set, signature: string } }
//   tokenNames(): Set(--kui-* · 색 역할 이름)
//   roles(): Set(색 역할 이름만 — x-kui-tokens.roles.names)
// 함수마다 마지막 인자로 계약 파일 경로를 줄 수 있다(없으면 이 레포의 contract/openapi.yaml) — 컴포지션 측정 스크립트가 이전 버전 계약 · 테스트 계약을 읽는다(D10 ⑥)
import { readFileSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const CONTRACT = path.join(root, "contract/openapi.yaml")
const unq = (s) => s.trim().replace(/^"(.*)"$/, "$1")
const ind = (l) => l.match(/^ */)[0].length

const lines = (file = CONTRACT) => readFileSync(file, "utf8").split("\n")

/** 진입점 이름(package.json 형식 "kriedombu-ui/next") → 내보내는 이름의 집합 · kinds: 이름 → 종류(components · hooks · functions · values · types) */
export function entries(kinds, file) {
  const L = lines(file)
  const out = {}
  let kindName = null
  const top = L.findIndex((l) => l === "x-kui:")
  const i = L.findIndex((l, k) => k > top && l === "  entries:")
  if (top < 0 || i < 0) throw new Error("계약에서 x-kui.entries를 찾지 못했다")
  let cur = null
  let listing = false
  for (let k = i + 1; k < L.length; k++) {
    const l = L[k]
    if (l.trim() && ind(l) <= 2) break
    const head = l.match(/^ {4}"([^"]+)":(.*)$/)
    if (head) {
      cur =
        head[1] === "." ? "kriedombu-ui" : `kriedombu-ui/${head[1].slice(2)}`
      out[cur] = new Set()
      listing = false
      continue
    }
    const kind = l.match(/^ {6}(components|hooks|functions|values|types):(.*)$/)
    if (kind) {
      listing = true
      kindName = kind[1]
      const inline = kind[2].trim()
      if (inline.startsWith("["))
        for (const n of inline.slice(1, -1).split(",")) {
          out[cur].add(unq(n))
          kinds?.set(unq(n), kindName)
        }
      continue
    }
    if (/^ {6}\w/.test(l)) listing = false
    const item = l.match(/^ {8}- (.+)$/)
    if (item && listing && cur) {
      out[cur].add(unq(item[1]))
      kinds?.set(unq(item[1]), kindName)
    }
  }
  if (!out["kriedombu-ui"]?.size)
    throw new Error("계약에서 진입점 이름을 읽지 못했다 — 형식이 바뀌었는가")
  return out
}

/** 컴포넌트 · 훅 · 함수 이름 → { kind, entry, attributes, signature } */
export function members(file) {
  const L = lines(file)
  const out = {}
  const start = L.findIndex((l) => l === "x-kui:")
  const stop = L.findIndex((l) => l === "x-kui-tokens:")
  let kind = null
  let name = null
  let field = null
  for (let k = start + 1; k < stop; k++) {
    const l = L[k]
    const top = l.match(/^ {2}(components|hooks|functions):$/)
    if (top) {
      kind = top[1]
      name = null
      continue
    }
    if (/^ {2}\S/.test(l)) {
      kind = null
      continue
    }
    if (!kind) continue
    const head = l.match(/^ {4}([\w$]+):$/)
    if (head) {
      name = head[1]
      out[name] = { kind, entry: null, attributes: new Set(), signature: "" }
      field = null
      continue
    }
    if (!name) continue
    const f = l.match(/^ {6}(\w+):(.*)$/)
    if (f) {
      field = f[1]
      if (field === "entry") out[name].entry = unq(f[2])
      if (field === "source") out[name].source = unq(f[2])
      if (field === "signature") out[name].signature += f[2]
      continue
    }
    const attr = l.match(/^ {8}([\w$-]+):/)
    if (field === "attributes" && attr) out[name].attributes.add(attr[1])
    if (field === "signature" && /^ {8}- /.test(l)) out[name].signature += l
  }
  if (Object.keys(out).length < 10)
    throw new Error(
      "계약에서 컴포넌트 · 훅 · 함수를 읽지 못했다 — 형식이 바뀌었는가"
    )
  return out
}

/** 토큰 이름 — x-kui-tokens의 --kui-* 전부 · 색 역할 이름 */
export function tokenNames(file) {
  const L = lines(file)
  const start = L.findIndex((l) => l === "x-kui-tokens:")
  const stop = L.findIndex((l, k) => k > start && /^\S/.test(l))
  const names = new Set()
  for (const l of L.slice(start + 1, stop < 0 ? undefined : stop)) {
    const m = l.match(/^\s+(?:- )?"(--kui-[\w-]+|[a-z][\w-]*)"/)
    if (m) names.add(m[1])
  }
  if (!names.size) throw new Error("계약에서 토큰 이름을 읽지 못했다")
  return names
}

/** 색 역할 이름 — x-kui-tokens.roles.names(테마가 이름 그대로 CSS 변수로 쓴다 · 01-테마 2) */
export function roles(file) {
  const L = lines(file)
  const top = L.indexOf("x-kui-tokens:")
  const at = L.findIndex((l, k) => k > top && l === "  roles:")
  const names = L.findIndex((l, k) => k > at && l === "    names:")
  const out = new Set()
  if (top >= 0 && at >= 0 && names >= 0)
    for (let k = names + 1; k < L.length; k++) {
      const m = L[k].match(/^ {6}- "([a-z][\w-]*)"$/)
      if (!m) break
      out.add(m[1])
    }
  if (!out.size)
    throw new Error("계약에서 색 역할 이름을 읽지 못했다 — 형식이 바뀌었는가")
  return out
}
