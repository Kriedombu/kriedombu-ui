"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { AppLink } from "../behavior/aria-router.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { EmptyValue } from "../text/Num.js";
import { StatusBadge } from "../status/StatusBadge.js";
import { PanelFrame } from "./Panel.js";
const comma = (n) => n.toLocaleString("ko-KR");
export function StatTiles({ label, tiles, total, formatValue = comma, ...rest }) {
    const copy = useCopy();
    if (!tiles.length)
        return null;
    const body = (t, badge) => {
        // 글 값은 숫자 서식 · 단위 · 비율을 건너뜀(Chakra FormatNumber · Polaris Text numeric — 숫자 서식은 숫자에만)
        const num = typeof t.value === "number" ? t.value : null;
        const text = typeof t.value === "string" ? t.value : null;
        const share = total && num !== null
            ? copy.stat.share(Math.round((num / total) * 100))
            : null;
        return (_jsxs(_Fragment, { children: [badge ? (_jsx(StatusBadge, { tone: t.tone, icon: null, children: t.label })) : (_jsx("span", { className: "kui-stat-label", children: t.label })), _jsx(SrGap, {}), " ", text !== null ? (_jsx("span", { className: "kui-stat-value", "data-text": "", children: text.trim() ? text : _jsx(EmptyValue, {}) })) : (_jsxs("span", { className: "kui-stat-value", children: [num === null ? _jsx(EmptyValue, {}) : formatValue(num), num !== null && (_jsx("span", { className: "kui-stat-unit", children: t.unit ?? copy.stat.unit }))] })), t.hint && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), " ", _jsx("span", { className: "kui-stat-note", children: t.hint })] })), share && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), " ", _jsx("span", { className: "kui-stat-note", children: share })] }))] }));
    };
    // 링크 타일이 하나도 없으면 읽는 패널 그룹
    if (!tiles.some((t) => t.href))
        return (_jsx("div", { ...domProps(rest, "stat-tiles"), "data-kind": "read", children: _jsx("ul", { className: "kui-stat-read", "aria-label": label, children: tiles.map((t) => (_jsx("li", { children: _jsx(PanelFrame, { as: "div", slot: "stat-tile", className: "kui-panel kui-stat-panel", children: body(t, false) }) }, t.id))) }) }));
    // 섞이면 링크 없는 타일은 같은 패널 안의 읽는 타일(05 40-11)
    return (_jsx("div", { ...domProps(rest, "stat-tiles"), "data-kind": "link", className: "kui-grid-box", children: _jsx("ul", { className: "kui-stat-tiles", "aria-label": label, children: tiles.map((t) => (_jsx("li", { className: "kui-stat-cell", children: t.href ? (_jsx(AppLink, { href: t.href, className: "kui-stat-link", children: body(t, true) })) : (_jsx("div", { className: "kui-stat-link", "data-read": "", children: body(t, true) })) }, t.id))) }) }));
}
