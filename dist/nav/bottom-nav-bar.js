"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 123 아래 내비게이션 바의 클라이언트 쪽(안쪽 도우미 — 내보내지 않음). 지금 위치(80 currentHref) · 막대 높이를 페이지 변수에(114 --kui-bottom-h)
// 화면 아래에 고정한 바라 높이를 --kui-bottom-h에 적는다 — 패키지가 문서 끝 여백(html padding-bottom — 마지막 내용이 가리지 않음) ·
// 포커스 여백(scroll-padding-bottom — WCAG 2.4.11) · 화면 높이(--kui-screen-h) · 60 하단 바의 쌓임(막대 위)을 맞춘다. 숨으면(넓은 너비) 0
import { useRef } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { usePageVar } from "../layout/page-vars.js";
import { CountBadge } from "../status/CountBadge.js";
import { useCurrent } from "./current.js";
import { NavLabel } from "./TopNav.js";
export function BottomNavBar({ label, items, current, ...rest }) {
    const copy = useCopy();
    const ref = useRef(null);
    usePageVar("--kui-bottom-h", ref);
    const now = useCurrent(items.map((i) => i.href), current);
    return (_jsx("nav", { ...domProps(rest), ref: ref, "aria-label": label, "data-print-hide": "", className: "kui-bottom-nav", children: _jsx("ul", { className: "kui-bottom-nav-list", children: items.map((it) => {
                const n = Math.max(0, Math.floor(it.count ?? 0) || 0);
                return (_jsx("li", { className: "kui-bottom-nav-item", children: _jsxs(AppLink, { href: it.href, "aria-current": it.href === now ? "page" : undefined, className: "kui-bottom-nav-link", children: [_jsxs("span", { className: "kui-bottom-nav-icon", "aria-hidden": "true", children: [it.icon, _jsx(CountBadge, { count: n, placement: "overlap" })] }), _jsx(NavLabel, { text: it.label }), n > 0 && (_jsx("span", { className: "kui-sr-only", children: copy.countBadge.label(n) }))] }) }, it.href));
            }) }) }));
}
