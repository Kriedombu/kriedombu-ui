"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 웹 셸 헤더의 보기 설정(SiteFrame settings). 닫힌 슬롯: 앱은 묶음 · 선택지 · 주소(데이터)만 주고, 그리기 · 키보드 · 좁은 너비 옮김은 템플릿이 한다.
// 선택지는 「주소를 바꾸는 링크」 — 고르면 기록을 쌓지 않고(replace) 스크롤을 그대로 둔 채 그 주소로 바뀐다(FilterPanel 링크 줄과 같은 방식 · 새로고침 · 링크 공유에 남음).
// 넓으면 헤더의 아이콘 버튼 → 팝오버, 좁으면(navWideFrom 아래) 메뉴 드로어 안 같은 묶음.
// 선택지 넷까지는 세그먼트 한 줄(35 SegmentedControl 값), 다섯부터는 두 열 링크 줄(FilterPanel 줄 값) — 색 점(swatch)은 장식
// 근거: Primer 헤더 테마 메뉴 · Atlassian Theme 버튼(헤더 오른쪽 아이콘 → 패널) · 링크 선택지는 GOV.UK 필터 링크
import { SlidersHorizontal } from "lucide-react";
import { useId } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { IconButton } from "../button/IconButton.js";
import { Popover } from "../overlay/Popover.js";
/** 세그먼트 한 줄로 그리는 선택지 수의 끝 — 다섯부터는 두 열 링크 줄 */
const ROW_MAX = 4;
function Group({ group }) {
    const id = useId();
    const row = group.options.length <= ROW_MAX;
    return (_jsxs("div", { role: "group", "aria-labelledby": `${id}-l`, "aria-describedby": group.description ? `${id}-d` : undefined, className: "kui-site-set-group", "data-slot": "site-settings-group", children: [_jsx("span", { id: `${id}-l`, className: "kui-site-set-label", children: group.label }), group.description && (_jsx("span", { id: `${id}-d`, className: "kui-site-set-desc", children: group.description })), _jsx("ul", { className: row ? "kui-seg-frame kui-site-set-row" : "kui-site-set-list", children: group.options.map((o) => (_jsx("li", { className: "kui-site-set-li", children: _jsxs(AppLink, { href: o.href, replace: true, scroll: false, "aria-current": o.isCurrent ? "true" : undefined, className: row
                            ? "kui-seg-item kui-site-set-seg"
                            : "kui-filter-line kui-site-set-line", "data-selected": row && o.isCurrent ? "true" : undefined, children: [o.swatch && (_jsx("span", { className: "kui-site-set-swatch", style: { background: o.swatch }, "aria-hidden": "true" })), _jsx("span", { className: "kui-site-set-text", children: o.label })] }) }, o.href + o.label))) }), group.detail && (_jsx("span", { className: "kui-site-set-detail", children: group.detail }))] }));
}
/** 설정 묶음 본문 — 팝오버 안과 드로어 안이 같다 */
export function SiteSettingsBody({ settings, }) {
    return (_jsxs("div", { className: "kui-site-set", "data-slot": "site-settings", children: [settings.description && (_jsx("p", { className: "kui-site-set-scope", children: settings.description })), settings.groups.map((g) => (_jsx(Group, { group: g }, g.label))), (settings.reset || settings.note) && (_jsxs("div", { className: "kui-site-set-foot", children: [settings.note && (_jsx("span", { className: "kui-site-set-note", children: settings.note })), settings.reset && (_jsx(AppLink, { href: settings.reset.href, replace: true, scroll: false, className: "kui-text-link", "data-variant": "sub", "data-slot": "site-settings-reset", children: settings.reset.label }))] }))] }));
}
/** 헤더의 설정 버튼 + 팝오버 */
export function SiteSettingsButton({ settings, }) {
    return (_jsx(Popover, { placement: "bottom end", title: settings.label, trigger: _jsx(IconButton, { variant: "ghost", label: settings.label, icon: _jsx(SlidersHorizontal, { size: 20 }), "data-slot": "site-settings-open" }), children: _jsx(SiteSettingsBody, { settings: settings }) }));
}
