import { jsx as _jsx } from "react/jsx-runtime";
// 상태 필터 링크(명세 38) — 원본 대런 웹 query-chips.tsx · 어드민 stats-view.tsx. 주소를 바꾸는 링크라 자바스크립트 없이도 된다
// 꼴 둘: 줄바꿈(기본) · 한 줄(wrap={false} — 넘치면 칩 줄이 제 안에서 가로로 스크롤. 높이가 정해진 막대 · 좁은 머리 줄. Material 3 scrollable tabs).
// 한 줄 꼴이 없어 높이 40 막대에서 줄을 바꿔 위아래로 넘쳤다(D10 F3 — 어드민 검토 막대)
import { AppLink } from "../behavior/aria-router.js";
import { domProps } from "../core/dom-props.js";
/** 서버 컴포넌트에서도 그린다 */
export function StatusTabs({ label, items, scroll = false, replace = true, wrap = true, ...rest }) {
    if (!items.length)
        return null;
    return (_jsx("nav", { ...domProps(rest, "status-tabs"), className: "kui-status-tabs", "data-wrap": wrap ? undefined : "false", "aria-label": label, children: _jsx("ul", { className: "kui-chip-row", children: items.map((it) => {
                const text = it.count === undefined
                    ? it.label
                    : `${it.label} ${it.count.toLocaleString("ko-KR")}`;
                return (_jsx("li", { children: _jsx(AppLink, { href: it.href, scroll: scroll, replace: replace, "aria-current": it.isCurrent ? "page" : undefined, className: "kui-chip", children: _jsx("span", { className: "kui-chip-keep", "data-text": text, children: _jsx("span", { children: text }) }) }) }, it.href + it.label));
            }) }) }));
}
