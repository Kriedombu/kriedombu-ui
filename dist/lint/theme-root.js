// 뿌리에만 묶인 테마 블록 검사(빈틈 G12-6) — 앱이 돌리는 `kriedombu-ui check`(bin/check.mjs)가 부른다. 파일을 읽지 않는다(bin이 읽어 넘김).
// 원인 꼴: 테마 블록(색 역할 --accent … 을 적은 CSS 규칙)이 모드 표시를 <html>에서만 읽는다(`:root[data-theme="dark"]` · `html.dark` · `:root` 뿐인 목록) —
//   Scope mode · 포털 뿌리가 제 data-theme를 적어도 그 값을 받을 규칙이 없어, 구역 안은 HeroUI 기본 다크와 쪽 값이 섞인다(docs/빈틈-G-조사.md G12 1-3).
// 맞는 꼴: 같은 목록에 구역 꼴(어느 요소에나 맞는 `[data-theme="dark"]` · `뿌리 [data-theme="dark"]` · `.dark`)이 함께 있음 — themeToCss(테마, { root })가 내는 꼴 ·
//   또는 같은 파일에 같은 모드의 구역 꼴 규칙이 그 블록의 역할을 같은 값으로 모두 적음(Atlassian 산출물의 html + subtree 두 규칙 꼴).
// 탈출: 그 규칙 줄 또는 윗줄 `kui-allow theme-root: 이유`(장부에 셈)
import { escaped } from "./overrides.js";
import { lineOf } from "./source-text.js";
/** CSS 주석만 빈칸으로(문자열은 살림 — [data-theme="dark"]를 읽는다) */
const maskComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
/** 괄호 깊이 0의 쉼표로 나눔 */
function splitList(text) {
    const out = [];
    let depth = 0;
    let cur = "";
    for (const c of text) {
        if (c === "(")
            depth++;
        if (c === ")")
            depth--;
        if (c === "," && depth === 0) {
            out.push(cur.trim());
            cur = "";
        }
        else
            cur += c;
    }
    if (cur.trim())
        out.push(cur.trim());
    return out;
}
/** 선언이 있는 맨 안쪽 규칙들(@layer · @media 안 포함) */
function rulesOf(src) {
    const css = maskComments(src);
    const out = [];
    for (const m of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
        const head = m[1].trim();
        if (!head || head.startsWith("@"))
            continue;
        const lead = m[1].length - m[1].trimStart().length;
        const decl = new Map();
        for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]*)/g))
            decl.set(d[1], d[2].trim().replace(/\s+/g, " "));
        out.push({
            line: lineOf(css, m.index + lead),
            selectors: splitList(head.replace(/\s+/g, " ")),
            decl,
        });
    }
    return out;
}
/** 선택자의 마지막 겹(주인) — 괄호 안(:has · :not · :is · :where 인자)은 빈 괄호로 */
function subject(selector) {
    const parts = [];
    let cur = "";
    let depth = 0;
    let bracket = false;
    for (const c of selector.trim()) {
        if (bracket) {
            cur += c;
            if (c === "]")
                bracket = false;
            continue;
        }
        if (c === "(") {
            if (depth === 0)
                cur += "(";
            depth++;
            continue;
        }
        if (c === ")") {
            depth--;
            if (depth === 0)
                cur += ")";
            continue;
        }
        if (depth > 0)
            continue;
        if (c === "[") {
            bracket = true;
            cur += c;
        }
        else if (/[\s>+~]/.test(c)) {
            // 결합자(띄움 · > · + · ~) — 대괄호 안의 ~= 는 위에서 건넘
            if (cur)
                parts.push(cur);
            cur = "";
        }
        else
            cur += c;
    }
    if (cur)
        parts.push(cur);
    return parts[parts.length - 1] ?? "";
}
/** 주인 겹이 <html>뿐인가(:root · html) */
const rootBound = (s) => /:root(?![\w-])|^html(?![\w-])/.test(subject(s));
/** 주인 겹의 모드 — dark · light · 표시 없으면 base(라이트로 셈) */
function modeOf(s) {
    const sub = subject(s);
    const m = sub.match(/\[data-theme\s*=\s*["']?(dark|light)["']?\s*\]/);
    if (m)
        return m[1];
    if (/\.dark(?![\w-])/.test(sub))
        return "dark";
    if (/\.light(?![\w-])/.test(sub))
        return "light";
    return "base";
}
/** 파일 묶음 → 뿌리에만 묶인 테마 블록 · 탈출로 넘긴 것 */
export function findRootThemeBlocks(files, roles) {
    const bad = [];
    const allowed = [];
    const ROLE = new Set([...roles].map((r) => `--${r}`));
    for (const { file, text } of files) {
        if (!file.endsWith(".css"))
            continue;
        const rules = rulesOf(text);
        const lines = text.split("\n");
        for (const rule of rules) {
            const own = [...rule.decl].filter(([k]) => ROLE.has(k));
            if (!own.length || !rule.selectors.every(rootBound))
                continue;
            // 같은 파일의 구역 꼴 짝: 같은 모드(base는 light) · 이 블록의 역할을 같은 값으로 모두 적음
            const modes = new Set(rule.selectors.map((s) => (modeOf(s) === "dark" ? "dark" : "light")));
            const paired = [...modes].every((mode) => rules.some((r) => r !== rule &&
                r.selectors.some((s) => !rootBound(s) && modeOf(s) === mode) &&
                own.every(([k, v]) => r.decl.get(k) === v)));
            if (paired)
                continue;
            const finding = {
                file,
                line: rule.line,
                text: `${rule.selectors.join(", ").slice(0, 90)} — 역할 ${own.length}개를 뿌리(<html>)에만 적은 테마 블록: Scope mode · 포털이 이 값을 받지 못합니다. themeToCss(테마, { root: "뿌리 선택자" })로 만들거나 같은 목록에 구역 꼴(뿌리 [data-theme="dark"])을 함께 적습니다`,
            };
            (escaped(lines, rule.line, "theme-root") ? allowed : bad).push(finding);
        }
    }
    return { bad, allowed };
}
