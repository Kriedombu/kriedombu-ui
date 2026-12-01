import { generate, measure, } from "./generate.js";
const HEX = /^#[0-9a-f]{6}$/i;
/** 씨앗 색 하나로 라이트 · 다크 한 벌을 만든다. 빌드 때 쓴다(화면에서 계산하지 않는다) */
export function createTheme(options) {
    const { seed, info, ink, allow = {} } = options;
    if (!HEX.test(seed))
        throw new Error(`createTheme: seed는 #rrggbb여야 합니다 — 「${seed}」`);
    const overrides = {
        ...(info && { "info-foreground": info }),
        ...(ink && { action: ink }),
        ...options.overrides,
    };
    const one = (mode) => {
        const g = generate(seed.toLowerCase(), mode);
        const roles = { ...g.roles };
        for (const [role, value] of Object.entries(overrides)) {
            if (!(role in roles))
                throw new Error(`createTheme: 없는 역할입니다 — 「${role}」`);
            const v = typeof value === "string" ? value : value[mode];
            if (v === undefined)
                continue;
            if (!HEX.test(v))
                throw new Error(`createTheme: ${role}는 #rrggbb여야 합니다 — 「${v}」`);
            roles[role] = v;
        }
        const touched = Object.keys(overrides).length > 0;
        const before = new Set(g.problems.map((p) => p.join()));
        const problems = touched
            ? measure(roles, mode).filter((p) => !before.has(p.join()))
            : g.problems;
        return { roles, notes: g.notes, problems };
    };
    const light = one("light");
    const dark = one("dark");
    const bad = [...light.problems, ...dark.problems];
    if (bad.length && Object.keys(allow).length === 0)
        throw new Error(`createTheme: 검사에 걸렸습니다(이유가 있으면 allow에 역할과 이유를 적습니다)\n- ${bad.map((p) => p.join(" — ")).join("\n- ")}`);
    return {
        seed,
        light: light.roles,
        dark: dark.roles,
        notes: { light: light.notes, dark: dark.notes },
        problems: { light: light.problems, dark: dark.problems },
        allowed: allow,
    };
}
const block = (selector, roles, scheme) => `${selector} {\n  color-scheme: ${scheme};\n${Object.entries(roles)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join("\n")}\n}\n`;
/** 테마 → CSS. 라이트가 정한 역할은 다크가 모두 정한다 */
export function themeToCss(theme, { name } = {}) {
    const scope = name ? `[data-kui-theme="${name}"]` : "";
    const root = scope || ":root";
    const missing = Object.keys(theme.light).filter((k) => !(k in theme.dark));
    if (missing.length)
        throw new Error(`themeToCss: 다크에 없는 역할 — ${missing.join(", ")}`);
    const head = [
        theme.seed && `씨앗 ${theme.seed}`,
        ...(theme.notes
            ? [
                ...theme.notes.light.map((n) => `라이트 ${n}`),
                ...theme.notes.dark.map((n) => `다크 ${n}`),
            ]
            : []),
        ...Object.entries(theme.allowed ?? {}).map(([k, v]) => `통과 ${k} — ${v}`),
    ].filter(Boolean);
    const light = `${root},\n${scope}[data-theme="light"],\n${scope} [data-theme="light"]`;
    const dark = scope
        ? `[data-theme="dark"]${scope},\n[data-theme="dark"] ${scope},\n${scope} [data-theme="dark"]`
        : `[data-theme="dark"]`;
    return `${head.length ? `/* ${head.join("\n   ")} */\n` : ""}@layer kriedombu.theme {\n${block(light, theme.light, "light")}${block(dark, theme.dark, "dark")}@media print {\n${block(`${root},\n${dark}`, theme.light, "light")}}\n}\n`;
}
