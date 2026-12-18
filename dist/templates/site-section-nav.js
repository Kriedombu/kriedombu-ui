"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 웹 셸 템플릿(SiteFrame)의 영역 문서 메뉴(sectionNav) — 좁은 너비의 메뉴 드로어 안, 주 메뉴 아래에 지금 영역의 문서 목록을 둔다.
// 넓은 너비에서는 화면(문서 사이드바)이 맡으므로 그리지 않는다 — 드로어가 좁은 너비에만 있다.
// 근거: Primer 문서 사이트(좁으면 드로어 안 영역 목록) · Carbon UI Shell 왼쪽 패널 · Atlassian 문서(좁으면 영역 내비게이션이 메뉴 안으로).
// 묶음은 네이티브 details/summary(WAI-ARIA APG 디스클로저 — 브라우저가 열림 상태를 알림) · 지금 위치를 품은 묶음만 펼친 채 시작한다
import { ChevronDown } from "lucide-react";
import { Fragment } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { useCurrent } from "../nav/current.js";
import { NavLabel } from "../nav/TopNav.js";
function Rows({ items, now, }) {
    return (_jsx("ul", { className: "kui-nav-rows", children: items.map((it) => (_jsx("li", { children: _jsx(AppLink, { href: it.href, "aria-current": it.href === now ? "page" : undefined, className: "kui-nav-row kui-site-sec-row", children: _jsx(NavLabel, { text: it.label }) }) }, it.href))) }));
}
/** 드로어 안 영역 문서 메뉴 */
export function SiteSectionNav({ nav }) {
    const now = useCurrent(nav.groups.flatMap((g) => g.items.map((i) => i.href)), undefined);
    return (_jsxs("nav", { "aria-label": nav.label, className: "kui-site-sec", "data-slot": "site-section-nav", children: [_jsx("span", { className: "kui-site-sec-label", children: nav.label }), nav.groups.map((g, i) => g.label ? (_jsxs("details", { className: "kui-site-sec-group", open: g.items.some((it) => it.href === now) || undefined, "data-slot": "site-section-group", children: [_jsxs("summary", { className: "kui-nav-row kui-site-sec-summary", children: [g.label, _jsx(ChevronDown, { className: "kui-fold-chevron", "aria-hidden": "true" })] }), _jsx(Rows, { items: g.items, now: now })] }, g.label)) : (_jsx(Fragment, { children: _jsx(Rows, { items: g.items, now: now }) }, i)))] }));
}
