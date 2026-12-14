// 게이트 · 캡처가 검사할 경로 — 이 레포의 두 레지스트리에서 만든다(보일러플레이트의 프리셋 레지스트리 lib/presets/registry.json은 제거했다 · docs/보일러플레이트-짝.md)
//   1. 샘플 화면 레지스트리 app/(sample)/_sample/registry.ts — 샘플 화면 · 화면 템플릿(주소 · 제출 뒤 주소 steps · 그룹)
//   2. 컴포넌트 목록 app/(kui)/parts/registry.ts + _registry/<그룹>.ts — 컴포넌트 데모 페이지 /parts/<slug>(목차 첫 화면 /가 링크로 늘어놓는다)
//   단계(Atomic Design)는 두 레지스트리 항목의 layer · 단계의 이름 · 뜻 · 순서는 app/(kui)/parts/layers.ts(layers()) — 검사 check:layers · 컴포넌트 목록 테스트 · 문서(D4)가 여기서 읽는다
//   W2 컴포넌트 판정은 docs/W2-컴포넌트판정.json(judgements() — slug → { status, date, ref, words })
//   상태(?state=)는 샘플 화면의 상태 목록 app/(sample)/_sample/states.ts의 STATE_IDS(검토 모드에서만 읽는다)
//   그 밖에 검사할 경로가 있으면 scripts/paths/*.json에 { "layout": [...], "a11y": [...] }로 더한다(레지스트리에 없는 주소만)
// 레지스트리 파일은 TS(경로 별칭 · 늦은 import)라 node로 바로 import하지 않고 글에서 읽는다 — 읽은 수가 0이면 던진다(레지스트리 형식이 바뀌면 검사가 헛돌지 않게)
// 환경 변수: LAYOUT_PATHS · A11Y_PATHS(쉼표 — 그것만) · SCREENS=slug,…(샘플 화면을 좁힘) · PARTS=slug,…(컴포넌트 페이지를 좁힘 · PARTS=none이면 컴포넌트 페이지 없음)
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"

const DIR = "scripts/paths"
const SCREEN_REGISTRY = "app/(sample)/_sample/registry.ts"
const STATES = "app/(sample)/_sample/states.ts"
const PART_REGISTRY = "app/(kui)/parts/registry.ts"
const PART_DIR = "app/(kui)/parts/_registry"
const LAYERS = "app/(kui)/parts/layers.ts"
const JUDGEMENTS = "docs/W2-컴포넌트판정.json"

const uniq = (a) => [...new Set(a)]
const str = (body, key) =>
  body.match(new RegExp(`\\b${key}:\\s*"([^"]*)"`))?.[1]
const only = (name) => {
  const v = process.env[name]
  return v ? v.split(",").filter(Boolean) : null
}

function lists() {
  if (!existsSync(DIR)) return []
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(path.join(DIR, f), "utf8")))
}

/** 단계 — layers.ts의 LAYERS 순서대로 { name, en, meaning } */
export function layers() {
  const src = readFileSync(LAYERS, "utf8")
  const body = src.slice(src.indexOf("export const LAYERS"))
  const all = [...body.matchAll(/\{([^{}]*)\}/g)].map((m) => ({
    name: str(m[1], "name"),
    en: str(m[1], "en"),
    meaning: str(m[1], "meaning"),
  }))
  if (!all.length || all.some((l) => !l.name || !l.meaning))
    throw new Error(`${LAYERS}에서 단계를 읽지 못했다 — 형식이 바뀌었는가`)
  return all
}

/** W2 컴포넌트 판정 — slug → { status, date, ref, words } (줄이 없으면 판정 안 됨) */
export const judgements = () => JSON.parse(readFileSync(JUDGEMENTS, "utf8"))

/** 샘플 화면 레지스트리의 항목 전부 — { no, slug, title, path, steps, group, layer } (SCREENS로 좁힌다) */
export function screens() {
  const src = readFileSync(SCREEN_REGISTRY, "utf8")
  const body = src.slice(src.indexOf("export const SCREENS"))
  const all = [...body.matchAll(/\{([^{}]*)\}/g)]
    .map((m) => m[1])
    .filter((b) => /\bslug:/.test(b))
    .map((b) => ({
      no: str(b, "no"),
      slug: str(b, "slug"),
      title: str(b, "title"),
      path: str(b, "path"),
      group: str(b, "group"),
      layer: str(b, "layer"),
      steps: [
        ...(b.match(/steps:\s*\[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g),
      ].map((x) => x[1]),
    }))
  if (!all.length || all.some((s) => !s.slug || !s.path))
    throw new Error(
      `${SCREEN_REGISTRY}에서 샘플 화면 항목을 읽지 못했다 — 레지스트리 형식이 바뀌었는가`
    )
  const want = only("SCREENS")
  if (want) {
    const unknown = want.filter((s) => !all.some((x) => x.slug === s))
    if (unknown.length)
      throw new Error(`SCREENS에 없는 이름 ${unknown.join(" · ")}`)
    return all.filter((s) => want.includes(s.slug))
  }
  return all
}

/** 컴포넌트 목록의 컴포넌트 전부(목차 순서) — { no, slug, name, title, group, layer, file } (PARTS로 좁힌다) */
export function parts() {
  const order = [
    ...readFileSync(PART_REGISTRY, "utf8").matchAll(
      /import \{ (\w+) \} from "\.\/_registry\/([\w-]+)"/g
    ),
  ].map((m) => m[2])
  const files = readdirSync(PART_DIR).filter((f) => f.endsWith(".ts"))
  const all = order
    .filter((n) => files.includes(`${n}.ts`))
    .flatMap((n) => {
      const src = readFileSync(path.join(PART_DIR, `${n}.ts`), "utf8")
      // 그룹 — 파일 하나에 한 그룹(const group = "…")이거나, 항목마다 group: "…" · group: 상수(const notice = "알림")
      const consts = Object.fromEntries(
        [...src.matchAll(/^const (\w+) = "([^"]+)"/gm)].map((m) => [m[1], m[2]])
      )
      const groupOf = (body) => {
        const v = body.match(/\bgroup:\s*(?:"([^"]+)"|(\w+))/)
        return v ? (v[1] ?? consts[v[2]]) : consts.group
      }
      return [...src.matchAll(/\{([^{}]*\bslug:[^{}]*)\}/g)].map((m) => ({
        no: str(m[1], "no"),
        slug: str(m[1], "slug"),
        name: str(m[1], "name"),
        title: str(m[1], "title"),
        group: groupOf(m[1]),
        layer: str(m[1], "layer"),
        // 앱 공용 진입점(결정 104 ②) — 있으면 「kriedombu-ui/app · kriedombu-ui/app/next」 형식
        entry: str(m[1], "entry"),
        // 이름이 공개 이름이 아닐 때 닿는 공개 이름(D5 찾은 것 13) — 「TextArea」 · 「Toaster · notify」 형식 · 맞는지는 check:contract
        reach: str(m[1], "reach"),
        file: `${PART_DIR}/${n}.ts`,
      }))
    })
  if (!all.length)
    throw new Error(
      `${PART_DIR}에서 컴포넌트 항목을 읽지 못했다 — 목차 형식이 바뀌었는가`
    )
  const noGroup = all.filter((p) => !p.group)
  if (noGroup.length)
    throw new Error(
      `${PART_DIR}에서 그룹을 읽지 못한 항목 ${noGroup.length} — ${noGroup.map((p) => p.slug).join(" · ")}(그룹 형식이 바뀌었는가)`
    )
  const want = only("PARTS")
  if (want?.includes("none")) return []
  if (want) {
    const unknown = want.filter((s) => !all.some((x) => x.slug === s))
    if (unknown.length)
      throw new Error(`PARTS에 없는 이름 ${unknown.join(" · ")}`)
    return all.filter((p) => want.includes(p.slug))
  }
  return all
}

/** 샘플 화면의 상태 id — states.ts의 STATE_IDS */
export function stateIds() {
  const src = readFileSync(STATES, "utf8")
  const list = src.match(/STATE_IDS[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? ""
  const ids = [...list.matchAll(/"([\w-]+)"/g)].map((m) => m[1])
  if (!ids.length) throw new Error(`${STATES}에서 STATE_IDS를 읽지 못했다`)
  return ids
}

/** 주소에 ?state=를 붙인다(이미 질의가 있으면 &) */
export const withState = (p, s) =>
  `${p}${p.includes("?") ? "&" : "?"}state=${s}`

/** 컴포넌트 데모 페이지 주소 */
export const partPaths = () => parts().map((p) => `/parts/${p.slug}`)

/** 샘플 화면의 상태 경로 — 화면마다 상태 전부 */
export const screenStatePaths = () =>
  screens().flatMap((s) => stateIds().map((st) => withState(s.path, st)))

/** 레이아웃 · 헤더 · 캡처가 여는 주소 — 목차 첫 화면(/) + 샘플 화면 · 템플릿 + 컴포넌트 페이지 + scripts/paths의 layout */
export function layoutPaths() {
  if (process.env.LAYOUT_PATHS) return process.env.LAYOUT_PATHS.split(",")
  return uniq([
    "/",
    ...screens().map((s) => s.path),
    ...partPaths(),
    ...lists().flatMap((l) => l.layout ?? []),
  ])
}

/** 맨 아래까지 내린 화면(「<주소>#bottom」 — 얇아진 고정 헤더 · 맨 위로 버튼이 보이는 상태) — 샘플 화면 · 템플릿 + 맨 위로 버튼 데모 페이지 */
export const bottomPaths = () => [
  ...screens().map((s) => `${s.path}#bottom`),
  ...parts()
    .filter((p) => p.slug === "back-to-top")
    .map((p) => `/parts/${p.slug}#bottom`),
]

/** 접근성이 여는 주소 — 레이아웃 주소 + 샘플 화면의 상태 전부 + 맨 아래까지 내린 화면 + scripts/paths의 a11y */
export function a11yPaths() {
  if (process.env.A11Y_PATHS) return process.env.A11Y_PATHS.split(",")
  return uniq([
    ...layoutPaths(),
    ...(process.env.LAYOUT_PATHS
      ? []
      : [...screenStatePaths(), ...bottomPaths()]),
    ...lists().flatMap((l) => l.a11y ?? []),
  ])
}

/** 샤드 — 환경 변수 name=k/n이면 목록을 n샤드로 나눈 k번째(1부터 · 번갈아 나눔). 없으면 그대로 */
export function share(list, name) {
  const v = process.env[name]
  if (!v) return list
  const [k, n] = v.split("/").map(Number)
  if (!(n >= 1 && k >= 1 && k <= n))
    throw new Error(`${name}=${v} — <k>/<n>(예: 2/4)`)
  return list.filter((_, i) => i % n === k - 1)
}
