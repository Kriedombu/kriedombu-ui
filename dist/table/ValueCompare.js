"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { ScrollShadow } from "../layout/ScrollShadow.js";
import { EmptyState } from "../notice/EmptyState.js";
import { StatusBadge } from "../status/StatusBadge.js";
import { EmptyValue } from "../text/Num.js";
const blank = (v) => v === null || v === undefined || v === "";
export function ValueCompare({ label, items, leftLabel, rightLabel, showSame = true, emphasize = "right", empty, ...rest }) {
    const copy = useCopy();
    const c = copy.compare;
    const rows = showSame ? items : items.filter((i) => i.state !== "same");
    const badge = (s) => s === "same" ? (_jsx(StatusBadge, { icon: null, children: c.same })) : (_jsx(StatusBadge, { tone: "warning", children: s === "different" ? c.different : c.onlyOne }));
    const strong = (s, side) => (s === "different" && (emphasize === "both" || emphasize === side)) ||
        (s === "onlyLeft" && side === "left") ||
        (s === "onlyRight" && side === "right");
    // 빈 값은 EmptyValue — 「—」만 읽히지 않고 「값 없음」으로(결정 174 C6)
    const value = (v) => (blank(v) ? _jsx(EmptyValue, {}) : v);
    if (!rows.length)
        return (_jsx("div", { ...domProps(rest, "value-compare"), "data-empty": "", children: empty ?? _jsx(EmptyState, { variant: "line", title: copy.list.emptyNone }) }));
    return (_jsx("div", { ...domProps(rest, "value-compare"), className: "kui-compare", children: _jsx(ScrollShadow, { orientation: "horizontal", size: 24, label: label, children: _jsxs("table", { className: "kui-compare-table", children: [_jsx("caption", { className: "kui-sr-only", children: label }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: c.item }), _jsx("th", { scope: "col", children: leftLabel }), _jsx("th", { scope: "col", children: rightLabel }), _jsxs("th", { scope: "col", className: "kui-compare-result", children: [c.result, _jsxs("span", { className: "kui-table-fit", "aria-hidden": "true", children: [_jsx("span", { children: badge("different") }), _jsx("span", { children: badge("same") }), _jsx("span", { children: badge("onlyLeft") })] })] })] }) }), _jsx("tbody", { children: rows.map((r) => (_jsxs("tr", { "data-state": r.state, children: [_jsx("th", { scope: "row", children: r.label }), _jsx("td", { "data-strong": strong(r.state, "left") ? "" : undefined, children: value(r.left) }), _jsx("td", { "data-strong": strong(r.state, "right") ? "" : undefined, children: value(r.right) }), _jsx("td", { className: "kui-compare-result", children: badge(r.state) })] }, r.id))) })] }) }) }));
}
