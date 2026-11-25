import {
  generate,
  measure,
  type Generated,
  type Mode,
  type Roles,
} from "./generate.ts"

export type Override = string | { light?: string; dark?: string }
export type CreateThemeOptions = {
  /** 씨앗 색 #rrggbb */
  seed: string
  /** 파랑 대신 진행 · 안내에 쓸 글 색 */
  info?: string
  /** overrides.action의 짧은 이름 — 채움 단추를 먹색으로 바꾸는 앱 */
  ink?: string
  /** 역할마다 덮을 값 */
  overrides?: Record<string, Override>
  /** 덮은 값이 검사에 걸려도 통과시키는 이유 — 역할 이름 → 이유(결과에 남는다) */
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

/** 씨앗 색 하나로 라이트 · 다크 한 벌을 만든다. 빌드 때 쓴다(화면에서 계산하지 않는다) */
export function createTheme(options: CreateThemeOptions): Theme {
  const { seed, info, ink, allow = {} } = options
  if (!HEX.test(seed))
    throw new Error(`createTheme: seed는 #rrggbb여야 합니다 — 「${seed}」`)
  const overrides: Record<string, Override> = {
    ...(info && { "info-foreground": info }),
    ...(ink && { action: ink }),
    ...options.overrides,
  }
  const one = (mode: Mode): Generated => {
    const g = generate(seed.toLowerCase(), mode)
    const roles = { ...g.roles }
    for (const [role, value] of Object.entries(overrides)) {
      if (!(role in roles))
        throw new Error(`createTheme: 없는 역할입니다 — 「${role}」`)
      const v = typeof value === "string" ? value : value[mode]
      if (v === undefined) continue
      if (!HEX.test(v))
        throw new Error(`createTheme: ${role}는 #rrggbb여야 합니다 — 「${v}」`)
      roles[role] = v
    }
    const touched = Object.keys(overrides).length > 0
    const before = new Set(g.problems.map((p) => p.join()))
    const problems = touched
      ? measure(roles, mode).filter((p) => !before.has(p.join()))
      : g.problems
    return { roles, notes: g.notes, problems }
  }
  const light = one("light")
  const dark = one("dark")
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
}
/** 테마 → CSS. 라이트가 정한 역할은 다크가 모두 정한다 */
export function themeToCss(
  theme: Pick<Theme, "light" | "dark"> & Partial<Theme>,
  { name }: CssOptions = {}
): string {
  const scope = name ? `[data-kui-theme="${name}"]` : ""
  const root = scope || ":root"
  const missing = Object.keys(theme.light).filter((k) => !(k in theme.dark))
  if (missing.length)
    throw new Error(`themeToCss: 다크에 없는 역할 — ${missing.join(", ")}`)
  const head = [
    theme.seed && `씨앗 ${theme.seed}`,
    ...(theme.notes
      ? [
          ...theme.notes.light.map((n) => `라이트 ${n}`),
          ...theme.notes.dark.map((n) => `다크 ${n}`),
        ]
      : []),
    ...Object.entries(theme.allowed ?? {}).map(([k, v]) => `통과 ${k} — ${v}`),
  ].filter(Boolean)
  const light = `${root},\n${scope}[data-theme="light"],\n${scope} [data-theme="light"]`
  const dark = scope
    ? `[data-theme="dark"]${scope},\n[data-theme="dark"] ${scope},\n${scope} [data-theme="dark"]`
    : `[data-theme="dark"]`
  return `${head.length ? `/* ${head.join("\n   ")} */\n` : ""}@layer kriedombu.theme {\n${block(light, theme.light, "light")}${block(dark, theme.dark, "dark")}@media print {\n${block(`${root},\n${dark}`, theme.light, "light")}}\n}\n`
}
