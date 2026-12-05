// 글 읽기 도우미 — 덮기 검사(bin `kriedombu-ui check` · components/lint/overrides.ts)와 레포의 시스템 검사(scripts/lib/css-walk.mjs가 다시 내보냄)가
// 함께 쓴다. 주석 · 문자열은 같은 길이의 빈칸으로 가려 줄 번호를 지킨다(D10 ② — 앱이 돌리는 검사와 레포 검사가 같은 몸을 쓰게 여기로 옮김)
/** CSS 주석 · 문자열을 빈칸으로(줄바꿈은 남김) */
export function mask(css, { strings = true } = {}) {
    let out = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    if (strings)
        out = out.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, (m) => m.length > 2 ? m[0] + " ".repeat(m.length - 2) + m[0] : m);
    return out;
}
/** 글 안 위치 → 줄 번호 */
export const lineOf = (text, index) => text.slice(0, index).split("\n").length;
/** 선택자 블록 목록(선택자 · 줄) — 선언이 없는 블록도 */
export function selectors(source, file = "") {
    const css = mask(source);
    const out = [];
    for (const m of css.matchAll(/([^{};]+)\{/g)) {
        const text = m[1].trim().replace(/\s+/g, " ");
        if (!text || text.startsWith("@"))
            continue;
        const lead = m[1].length - m[1].trimStart().length;
        const shown = mask(source, { strings: false })
            .slice(m.index, m.index + m[1].length)
            .trim()
            .replace(/\s+/g, " ");
        out.push({ file, line: lineOf(css, m.index + lead), text, shown });
    }
    return out;
}
/** JS · TS 글의 주석 자리 [시작, 끝) — 문자열 · 템플릿 · 정규식 글자 안은 주석이 아니다 */
export function jsCommentRanges(src) {
    const out = [];
    // 앞 글자가 이것이면 「/」는 나눗셈이 아니라 정규식의 시작
    const REGEX_BEFORE = /[(,=:[!&|?{};+\-*%<>~^]|^$|\breturn$|\btypeof$/;
    let i = 0;
    let prev = "";
    while (i < src.length) {
        const c = src[i];
        const n = src[i + 1];
        if (c === "/" && n === "/") {
            const end = src.indexOf("\n", i);
            const to = end < 0 ? src.length : end;
            out.push([i, to]);
            i = to;
        }
        else if (c === "/" && n === "*") {
            const end = src.indexOf("*/", i + 2);
            const to = end < 0 ? src.length : end + 2;
            out.push([i, to]);
            i = to;
        }
        else if (c === '"' || c === "'" || c === "`") {
            let j = i + 1;
            while (j < src.length && src[j] !== c)
                j += src[j] === "\\" ? 2 : 1;
            i = j + 1;
            prev = c;
        }
        else if (c === "/" && REGEX_BEFORE.test(prev)) {
            let j = i + 1;
            let inClass = false;
            while (j < src.length && src[j] !== "\n") {
                if (src[j] === "\\")
                    j += 2;
                else {
                    if (src[j] === "[")
                        inClass = true;
                    else if (src[j] === "]")
                        inClass = false;
                    else if (src[j] === "/" && !inClass)
                        break;
                    j++;
                }
            }
            i = j + 1;
            prev = "/";
        }
        else {
            if (!/\s/.test(c)) {
                const word = src.slice(Math.max(0, i - 6), i + 1).match(/\w+$/);
                prev = word && /\w/.test(c) ? word[0] : c;
            }
            i++;
        }
    }
    return out;
}
/** JS · TS 글에서 주석을 빈칸으로(문자열 · 템플릿 · 정규식 글자 안은 그대로). 길이와 줄은 지킨다 */
export function maskJsComments(src) {
    const out = src.split("");
    for (const [from, to] of jsCommentRanges(src))
        for (let k = from; k < to; k++)
            if (out[k] !== "\n")
                out[k] = " ";
    return out.join("");
}
/** 주석들(시작 줄 · 글) — JS · TS는 jsCommentRanges, CSS는 블록 주석 */
export function commentsOf(src, css = false) {
    const ranges = css
        ? [...src.matchAll(/\/\*[\s\S]*?\*\//g)].map((m) => [
            m.index,
            m.index + m[0].length,
        ])
        : jsCommentRanges(src);
    return ranges.map(([a, b]) => ({
        line: lineOf(src, a),
        text: src.slice(a, b),
    }));
}
