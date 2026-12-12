// kui-allow-file dev-throw: 앱 설정 함수(createTheme · themeToCss) — 그리는 중이 아니라 모듈 맨 위 · 빌드에서 호출하며, 틀린 테마 설정은 빌드에서 멈춰야 한다
import {
  generate,
  measure,
  type Generated,
  type Mode,
  type Roles,
} from "./generate.ts"
import { INVERSE_ROLES, inverseRoles } from "./inverse.ts"

export type Override = string | { light?: string; dark?: string }
export type CreateThemeOptions = {
  /** 시드 색 #rrggbb */
  seed: string
  /** 파랑 대신 진행 · 안내에 쓸 글 색 */
  info?: string
  /** overrides.action의 짧은 이름 — solid 버튼을 잉크 색으로 바꾸는 앱 */
  ink?: string
  /** 역할마다 오버라이드할 값 */
  overrides?: Record<string, Override>
  /** 오버라이드한 값이 검사에 걸려도 통과시키는 이유 — 역할 이름 → 이유(결과에 남는다) */
  allow?: Record<string, string>
}
export type Theme = {
  seed: string
  light: Roles
  dark: Roles
  notes: Record<Mode, string[]>
  problems: Record<Mode, [string, string][]>
  allowed: Record<string, string>
}

const HEX = /^#[0-9a-f]{6}$/i

/** 시드 색 하나로 라이트 · 다크 한 벌을 만든다. 빌드 때 쓴다(화면에서 계산하지 않는다) */
export function createTheme(options: CreateThemeOptions): Theme {
  const { seed, info, ink, allow = {} } = options
  if (!HEX.test(seed))
    throw new Error(`createTheme: seed는 #rrggbb여야 합니다 — 「${seed}」`)
  const overrides: Record<string, Override> = {
    ...(info && { "info-foreground": info }),
    ...(ink && { action: ink }),
    ...options.overrides,
  }
  const given = (role: string, mode: Mode) => {
    const value = overrides[role]
    return typeof value === "string" ? value : value?.[mode]
  }
  const touched = Object.keys(overrides).length > 0
  const apply = (mode: Mode) => {
    const g = generate(seed.toLowerCase(), mode)
    const roles = { ...g.roles }
    for (const role of Object.keys(overrides)) {
      if (!(role in roles))
        throw new Error(`createTheme: 없는 역할입니다 — 「${role}」`)
      const v = given(role, mode)
      if (v === undefined) continue
      if (!HEX.test(v))
        throw new Error(`createTheme: ${role}는 #rrggbb여야 합니다 — 「${v}」`)
      roles[role] = v
    }
    return { g, roles }
  }
  const L = apply("light")
  const D = apply("dark")
  // 반전 패널(G12-5)은 오버라이드한 글 · 바탕을 따라 다시 고른다 — 반전 패널 역할을 직접 오버라이드했으면 그 값
  if (touched)
    for (const [mode, own, other] of [
      ["light", L.roles, D.roles],
      ["dark", D.roles, L.roles],
    ] as const) {
      const inv = inverseRoles(mode, own, other)
      for (const role of INVERSE_ROLES)
        if (given(role, mode) === undefined) own[role] = inv[role]
    }
  const one = ({ g, roles }: typeof L, mode: Mode): Generated => {
    const before = new Set(g.problems.map((p) => p.join()))
    const problems = touched
      ? measure(roles, mode).filter((p) => !before.has(p.join()))
      : g.problems
    return { roles, notes: g.notes, problems }
  }
  const light = one(L, "light")
  const dark = one(D, "dark")
  const bad = [...light.problems, ...dark.problems]
  if (bad.length && Object.keys(allow).length === 0)
    throw new Error(
      `createTheme: 검사에 걸렸습니다(이유가 있으면 allow에 역할과 이유를 적습니다)\n- ${bad.map((p) => p.join(" — ")).join("\n- ")}`
    )
  return {
    seed,
    light: light.roles,
    dark: dark.roles,
    notes: { light: light.notes, dark: dark.notes },
    problems: { light: light.problems, dark: dark.problems },
    allowed: allow,
  }
}

const block = (selector: string, roles: Roles, scheme: Mode) =>
  `${selector} {\n  color-scheme: ${scheme};\n${Object.entries(roles)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join("\n")}\n}\n`

export type CssOptions = {
  /** 한 앱에 테마를 여럿 둘 때의 이름 — data-kui-theme="이름" 안에만 건다 */
  name?: string
  /**
   * 앱이 고른 루트 선택자(<html>에 맞는 겹이 하나 — `:root` · `html`로 시작, 예: `:root[data-preset="sale"]`). 주면 라이트 · 다크 값을
   * 루트와 그 아래 스코프(`Scope mode` · 포털) 두 형식으로 낸다 — 프리셋 테마를 페이지마다 고르는 앱도 스코프 모드가 그 테마의 값을 따른다(누락 기능 G12-2). name과 함께 쓰지 않는다
   */
  root?: string
  /** 역할 밖 앱 값(--이름) — 같은 블록에 모드마다 함께 낸다. 글 하나면 두 모드 같은 값 */
  extra?: Record<string, Override>
}

const NAME = /^[a-z][a-z0-9-]*$/
/** 루트 선택자 — 괄호 안을 빼면 겹 하나(사이 띄움 · 결합자 · 쉼표 없음)이고 :root · html로 시작 */
function checkRoot(root: string) {
  let flat = ""
  let depth = 0
  for (const c of root) {
    if (c === "(") depth++
    if (depth === 0) flat += c
    if (c === ")") depth--
  }
  if (
    depth !== 0 ||
    /[{};]/.test(root) ||
    !/^(:root|html)(?![\w-])/.test(flat) ||
    /[\s,>+~]/.test(flat)
  )
    throw new Error(
      `themeToCss: root는 <html>에 맞는 겹 하나(:root · html로 시작 · 쉼표 · 띄움 없음)여야 합니다 — 「${root}」`
    )
}

/** 테마 → CSS. 라이트가 정한 역할은 다크가 모두 정한다 */
export function themeToCss(
  theme: Pick<Theme, "light" | "dark"> & Partial<Theme>,
  options: CssOptions = {}
): string {
  const { name, extra = {} } = options
  const rooted = options.root
  if (name && rooted)
    throw new Error("themeToCss: name과 root는 함께 쓰지 않습니다")
  if (rooted !== undefined) checkRoot(rooted)
  const scope = name ? `[data-kui-theme="${name}"]` : ""
  const root = scope || rooted || ":root"
  const missing = Object.keys(theme.light).filter((k) => !(k in theme.dark))
  if (missing.length)
    throw new Error(`themeToCss: 다크에 없는 역할 — ${missing.join(", ")}`)
  const add: Record<Mode, Roles> = { light: {}, dark: {} }
  for (const [k, v] of Object.entries(extra)) {
    if (!NAME.test(k) || k.startsWith("kui-") || k in theme.light)
      throw new Error(
        `themeToCss: extra 이름은 역할 · 토큰(--kui-)이 아닌 소문자 이름입니다(역할은 createTheme의 overrides로) — 「${k}」`
      )
    for (const m of ["light", "dark"] as const) {
      const x = typeof v === "string" ? v : v[m]
      if (x === undefined) continue
      if (!x.trim() || /[{};]/.test(x))
        throw new Error(
          `themeToCss: extra ${k}의 값이 비었거나 { } ;가 있습니다`
        )
      add[m][k] = x
    }
  }
  const head = [
    theme.seed && `시드 ${theme.seed}`,
    ...(theme.notes
      ? [
          ...theme.notes.light.map((n) => `라이트 ${n}`),
          ...theme.notes.dark.map((n) => `다크 ${n}`),
        ]
      : []),
    ...Object.entries(theme.allowed ?? {}).map(([k, v]) => `통과 ${k} — ${v}`),
  ].filter(Boolean)
  // 이름 없는 테마: 라이트 :root · [data-theme="light"], 다크 [data-theme="dark"] — 모드 표시가 붙은 요소 자신에 거는 패턴이라 겹친 스코프도 가장 가까운 표시를 따른다.
  // 루트(root): 같은 값을 루트와 그 아래 스코프 두 형식으로(Atlassian html + subtree 패턴) — 루트에만 묶으면 Scope mode · 포털이 받지 못한다(누락 기능 G12).
  // 이름 테마: 조상의 다크 표시를 읽는 패턴은 라이트 표시를 단 요소를 거른다 — 다크 쪽 안 라이트 스코프(G12-3 · MDN @scope 「scoping proximity」의 결함 패턴)
  const light = rooted
    ? `${root},\n${root}[data-theme="light"],\n${root} [data-theme="light"]`
    : `${root},\n${scope}[data-theme="light"],\n${scope} [data-theme="light"]`
  const dark = scope
    ? `[data-theme="dark"]${scope},\n[data-theme="dark"] ${scope}:not([data-theme="light"]),\n${scope} [data-theme="dark"]`
    : rooted
      ? `${root}[data-theme="dark"],\n${root} [data-theme="dark"]`
      : `[data-theme="dark"]`
  const lightRoles = { ...theme.light, ...add.light }
  return `${head.length ? `/* ${head.join("\n   ")} */\n` : ""}@layer kriedombu.theme {\n${block(light, lightRoles, "light")}${block(dark, { ...theme.dark, ...add.dark }, "dark")}@media print {\n${block(`${root},\n${dark}`, lightRoles, "light")}}\n}\n`
}
