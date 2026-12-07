// 덮기 검사의 몸(시스템 검사 2 — W1-첫일 3절 11 · CLAUDE.md 원칙 1 「시스템이 정하고 화면이 따른다 — 잎은 부품 모양을 덮지 않는다」 ·
//   00-공통 1-4 「className으로 모양을 덮는 길을 열지 않는다」 · 부품-쓰는법 규칙 「className · style을 받지 않는다」).
// 앱이 `kriedombu-ui check`로 돌리고, 레포의 `pnpm check:overrides`(scripts/check-overrides.mjs)도 같은 bin으로 견본 앱(app/)을 잰다 — 몸은 여기 하나(D10 ②).
// 파일을 읽지 않는다(bin이 읽어 넘김) — 브라우저 · Node 어디서든 같은 결과
//   가. CSS 선택자가 부품 클래스(.kui-*) · 부품 자리([data-slot]) · HeroUI 클래스(부품이 감싼 것)를 겨냥
//   나. kriedombu-ui에서 부른 부품에 className · style · UNSAFE_className · UNSAFE_style을 넘김
//   다. 앱 요소의 className에 부품 클래스(kui-…) — 부품의 모양을 빌려 씀 · Tailwind 임의 선택자([&_.kui-…])
//   라. 앱 코드 글자 속 `.kui-` · `[data-slot="부품 자리"]` 선택자(querySelector · <style> 글) — 부품 안쪽을 부름
//   마. 앱 요소에 부품의 data-slot(부품이 쓰는 이름)을 달아 부품 규칙(인쇄 · 초점 등)을 빌림
//   바. style 안에서 부품 토큰(--kui-*) · 역할 색(--accent …) · HeroUI 변수(--disabled-opacity …)를 다시 정함
//   사. 표시 단계 토큰(--kui-display-* — 결정 161 G5 닫힌 꼴)을 앱 CSS · 코드 글자가 부름 — 읽기만 해도 막는다(쓰는 길은 틀 자료 header.size="display" · 히어로 · 배너 자리)
// 허용: 데모 배치 클래스(demo-*) · 토큰을 읽기만 하는 것(var(--kui-…)) · 테마 · 밀도 · 모서리 문맥(data-kui-theme · data-density · data-radius) ·
//   모양 없는 부품(PLAIN_PARTS) · 탈출 표기(`kui-allow overrides: 이유` — 같은 줄 또는 윗줄 · 장부에 셈)
import { ESCAPE, PLAIN_PARTS } from "./assembly.js";
import { lineOf, mask, maskJsComments, selectors } from "./source-text.js";
const PKG = /^kriedombu-ui(\/.*)?$/;
/** 표시 단계 토큰 이름(사.) */
const DISPLAY_TOKEN = /--kui-display-[\w-]*/g;
/** <Tag … > 의 깊이 0 속성 이름 · 자리(중괄호 · 문자열 안은 건너뜀) */
function attrsAt(text, start) {
    const names = [];
    let i = start;
    let depth = 0;
    let word = "";
    while (i < text.length) {
        const c = text[i];
        if (c === '"' || c === "'" || c === "`") {
            let j = i + 1;
            while (j < text.length && text[j] !== c)
                j += text[j] === "\\" ? 2 : 1;
            i = j + 1;
            continue;
        }
        if (c === "{")
            depth++;
        else if (c === "}")
            depth--;
        else if (depth === 0 && c === ">")
            break;
        if (depth === 0 && /[\w-]/.test(c))
            word += c;
        else {
            if (word && depth === 0 && text[i] === "=")
                names.push({ name: word, index: i - word.length });
            if (!/\s/.test(c) || c === "=")
                word = c === "=" ? word : "";
            if (c !== "=")
                word = "";
        }
        i++;
    }
    return names;
}
/** 문자열 · 템플릿 글자들과 시작 위치 */
const literalsWithIndex = (text) => [
    ...text.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g),
].map((m) => ({ index: m.index, s: m[1] ?? m[2] ?? m[3] ?? "" }));
/** 그 줄 또는 윗줄에 이유 있는 `kui-allow 규칙` 탈출이 있는가 */
export function escaped(lines, line, rule) {
    for (const l of [lines[line - 1], lines[line - 2]]) {
        const m = l?.match(ESCAPE);
        if (m && m[1] === rule && m[2])
            return true;
    }
    return false;
}
/** 파일 묶음 → 덮기 찾은 것 · 탈출로 넘긴 것 · 모양 없는 부품 사용 수 */
export function findOverrides(files, data) {
    const bad = [];
    const allowed = [];
    const plain = {};
    const ROLES = new Set([...data.roles].map((r) => `--${r}`));
    for (const { file, text: src } of files) {
        const lines = src.split("\n");
        const add = (line, kind, text) => (escaped(lines, line, "overrides") ? allowed : bad).push({
            kind,
            file,
            line,
            text,
        });
        if (file.endsWith(".css")) {
            // 가.
            for (const s of selectors(src, file)) {
                const why = [];
                if (/\.kui-/.test(s.text))
                    why.push("부품 클래스");
                if (/\[data-slot/.test(s.text))
                    why.push("부품 자리");
                const heroHit = [...s.text.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)]
                    .map((m) => m[1])
                    .filter((c) => data.hero.has(c) && !c.startsWith("demo-"));
                if (heroHit.length)
                    why.push(`HeroUI ${heroHit.join(" ")}`);
                if (why.length)
                    add(s.line, "가. CSS 겨냥", `${s.shown.slice(0, 90)} — ${why.join(" · ")}`);
            }
            // 사. 표시 단계 토큰 — 주석 밖 어디든(선언 값 · 변수 정의)
            const css = mask(src, { strings: false });
            for (const m of css.matchAll(DISPLAY_TOKEN))
                add(lineOf(css, m.index), "사. 표시 단계를 씀", m[0]);
            continue;
        }
        const text = maskJsComments(src);
        // 나. 부품에 className · style
        const names = new Set();
        for (const m of text.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["']([^"']+)["']/g))
            if (PKG.test(m[2]))
                for (const part of m[1].split(",")) {
                    const n = part
                        .trim()
                        .split(/\s+as\s+/)
                        .pop();
                    if (n && !/^type\s/.test(part.trim()))
                        names.add(n);
                }
        for (const m of text.matchAll(/<([A-Z][\w]*)(\.[\w.]+)?(?=[\s/>])/g)) {
            if (!names.has(m[1]))
                continue;
            if (PLAIN_PARTS.includes(m[1])) {
                plain[m[1]] = (plain[m[1]] ?? 0) + 1;
                continue;
            }
            // 속성마다 그 줄로 — 탈출 표기는 속성 위에 단다
            for (const a of attrsAt(text, m.index + m[0].length))
                if (/^(className|style|UNSAFE_className|UNSAFE_style)$/.test(a.name))
                    add(lineOf(text, a.index), "나. 부품에 넘김", `<${m[1]}${m[2] ?? ""}> ${a.name}`);
        }
        for (const { index, s } of literalsWithIndex(text)) {
            const line = lineOf(text, index);
            // 다. className 글자 속 kui- 클래스 · 임의 선택자
            const before = text.slice(Math.max(0, index - 40), index);
            const inClass = /className\s*=\s*\{?[^}]*$|\bcx\(|\bcn\(/.test(before);
            if (inClass)
                for (const tok of s.split(/\s+/))
                    if (/^kui-|\.kui-|\[data-slot/.test(tok))
                        add(line, "다. 부품 클래스를 씀", tok);
            // 사. 표시 단계 토큰 — class 토막 · style 값 · 템플릿 글 어디든
            for (const m of s.matchAll(DISPLAY_TOKEN))
                add(line, "사. 표시 단계를 씀", m[0]);
            // 라. 선택자 글자
            if (!inClass) {
                if (/(^|[\s,>+~(])\.kui-[\w-]/.test(s))
                    add(line, "라. 안쪽 부름", s.slice(0, 90));
                for (const m of s.matchAll(/\[data-slot\s*[~|^$*]?=\s*["']?([\w-]+)/g))
                    if (data.slots.has(m[1]))
                        add(line, "라. 안쪽 부름", `[data-slot=${m[1]}]`);
            }
        }
        // 마. 앱 요소에 부품 data-slot
        for (const m of text.matchAll(/<([a-z][\w-]*)\b[^<>]*?\bdata-slot\s*=\s*["']([\w-]+)["']/g))
            if (data.slots.has(m[2]) && !m[2].startsWith("demo-"))
                add(lineOf(text, m.index), "마. 부품 자리를 빌림", `<${m[1]} data-slot="${m[2]}">`);
        // 바. style 안 변수 다시 정하기 — 객체 열쇠 "--이름": 또는 setProperty("--이름"
        for (const m of text.matchAll(/["'](--[\w-]+)["']\s*:|setProperty\(\s*["'](--[\w-]+)["']/g)) {
            const v = m[1] ?? m[2];
            const kind = v.startsWith("--kui-")
                ? "부품 토큰"
                : ROLES.has(v)
                    ? "역할 색"
                    : /^--(disabled|focus|radius|field|surface|overlay|accent|danger|success|warning|default|scroll)/.test(v)
                        ? "HeroUI 변수"
                        : null;
            if (kind)
                add(lineOf(text, m.index), "바. 변수 다시 정함", `${v} — ${kind}`);
        }
    }
    return { bad, allowed, plain };
}
