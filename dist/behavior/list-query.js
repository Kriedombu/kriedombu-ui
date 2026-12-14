/** 기본값이 있는 조건의 「전체」 */
export const LIST_ALL = "all";
export const RESET_ON_CHANGE = ["page"];
/** 주소 값 하나(같은 이름이 여럿이면 첫째 · 빈 값은 없음) */
export function one(v) {
    return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
}
/** 페이지 번호 — 소수는 내림, 1 미만 · 수가 아니면 1(05 60·70-17) */
export function pageOf(params, key = "page") {
    const n = Math.floor(Number(one(params[key]) ?? 1));
    return Number.isFinite(n) && n > 0 ? n : 1;
}
/** 전체 페이지 수 — 응답이 답한 크기로 센다. 크기가 0 이하면 1 */
export function pageCountOf(page) {
    return page.size > 0 ? Math.max(1, Math.ceil(page.total / page.size)) : 1;
}
/** 지금 주소에서 몇 개만 바꾼 주소 — null · 빈 값 · 기본값은 쿼리에서 뺀다 */
export function hrefWith(path, params, changes, opts = {}) {
    const { resetOnChange = RESET_ON_CHANGE, defaults, sortDefault } = opts;
    const next = new URLSearchParams();
    const src = params instanceof URLSearchParams ? Object.fromEntries(params) : params;
    for (const [k, v] of Object.entries(src)) {
        const val = one(v);
        if (val && (opts.keepPage || !resetOnChange.includes(k)))
            next.set(k, val);
    }
    for (const [k, v] of Object.entries(changes)) {
        const def = defaults?.[k];
        if (def !== undefined) {
            if (v == null || v === "")
                next.set(k, LIST_ALL);
            else if (v === def)
                next.delete(k);
            else
                next.set(k, v);
            continue;
        }
        const bare = v == null ||
            v === "" ||
            (k === "page" && v === "1") ||
            (k === "sort" && v === sortDefault);
        if (bare)
            next.delete(k);
        else
            next.set(k, v);
    }
    const s = next.toString();
    return s ? `${path}?${s}` : path;
}
/** 검색 폼이 함께 보낼 조건(숨은 필드) — 검색어 · 페이지를 뺀 지금 조건 */
export function keepFor(params, name = "q", resetOnChange = RESET_ON_CHANGE) {
    const keep = {};
    for (const [k, v] of Object.entries(params)) {
        const val = one(v);
        if (val && k !== name && !resetOnChange.includes(k))
            keep[k] = val;
    }
    return keep;
}
