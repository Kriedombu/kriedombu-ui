import { jsx as _jsx } from "react/jsx-runtime";
// 상태 필터 링크(명세 38) — 원본 대런 웹 query-chips.tsx · 어드민 stats-view.tsx. 주소를 바꾸는 링크라 자바스크립트 없이도 된다
import { AppLink } from "../behavior/aria-router.js";
import { domProps } from "../core/dom-props.js";
/** 서버 컴포넌트에서도 그린다 */
export function StatusTabs({ label, items, scroll = false, replace = true, ...rest }) {
    if (!items.length)
        return null;
    return (_jsx("nav", { ...domProps(rest), "data-slot": "status-tabs", className: "kui-status-tabs", "aria-label": label, children: _jsx("ul", { className: "kui-chip-row", children: items.map((it) => {
                const text = it.count === undefined
                    ? it.label
                    : `${it.label} ${it.count.toLocaleString("ko-KR")}`;
                return (_jsx("li", { children: _jsx(AppLink, { href: it.href, scroll: scroll, replace: replace, "aria-current": it.isCurrent ? "page" : undefined, className: "kui-chip", children: _jsx("span", { className: "kui-chip-keep", "data-text": text, children: _jsx("span", { children: text }) }) }) }, it.href + it.label));
            }) }) }));
}
