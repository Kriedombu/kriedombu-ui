"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { ScrollShadow } from "../layout/ScrollShadow.js";
import { EmptyState } from "../notice/EmptyState.js";
import { StatusBadge } from "../status/StatusBadge.js";
import { EmptyValue } from "../text/Num.js";
import { DetailList } from "./DetailList.js";
const blank = (v) => v === null || v === undefined || v === "";
export function ValueCompare({ label, items, leftLabel, rightLabel, showSame = true, emphasize = "right", empty, narrow = "list", ...rest }) {
    const copy = useCopy();
    const c = copy.compare;
    const rows = showSame ? items : items.filter((i) => i.state !== "same");
    const badge = (s) => s === "same" ? (_jsx(StatusBadge, { icon: null, children: c.same })) : (_jsx(StatusBadge, { tone: "warning", children: s === "different" ? c.different : c.onlyOne }));
    const strong = (s, side) => (s === "different" && (emphasize === "both" || emphasize === side)) ||
        (s === "onlyLeft" && side === "left") ||
        (s === "onlyRight" && side === "right");
    // 빈 값은 EmptyValue — 「—」만 읽히지 않고 「값 없음」으로
    const value = (v) => (blank(v) ? _jsx(EmptyValue, {}) : v);
    if (!rows.length)
        return (_jsx("div", { ...domProps(rest, "value-compare"), "data-empty": "", children: empty ?? _jsx(EmptyState, { variant: "line", title: copy.list.emptyNone }) }));
    // 강조 쪽 값 — 표 셀과 목록 값이 같은 표시(data-strong)
    const side = (r, k) => strong(r.state, k) ? "" : undefined;
    return (_jsxs("div", { ...domProps(rest, "value-compare"), className: "kui-compare", "data-narrow": narrow, children: [_jsx("div", { className: "kui-compare-wide", children: _jsx(ScrollShadow, { orientation: "horizontal", size: 24, label: label, children: _jsxs("table", { className: "kui-compare-table", children: [_jsx("caption", { className: "kui-sr-only", children: label }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: c.item }), _jsx("th", { scope: "col", children: leftLabel }), _jsx("th", { scope: "col", children: rightLabel }), _jsxs("th", { scope: "col", className: "kui-compare-result", children: [c.result, _jsxs("span", { className: "kui-table-fit", "aria-hidden": "true", children: [_jsx("span", { children: badge("different") }), _jsx("span", { children: badge("same") }), _jsx("span", { children: badge("onlyLeft") })] })] })] }) }), _jsx("tbody", { children: rows.map((r) => (_jsxs("tr", { "data-state": r.state, children: [_jsx("th", { scope: "row", children: r.label }), _jsx("td", { "data-strong": side(r, "left"), children: value(r.left) }), _jsx("td", { "data-strong": side(r, "right"), children: value(r.right) }), _jsx("td", { className: "kui-compare-result", children: badge(r.state) })] }, r.id))) })] }) }) }), narrow === "list" && (_jsx("ul", { className: "kui-compare-list", "aria-label": label, children: rows.map((r) => (_jsxs("li", { className: "kui-compare-item", "data-state": r.state, children: [_jsxs("div", { className: "kui-compare-item-head", children: [_jsx("span", { className: "kui-compare-item-name", children: r.label }), badge(r.state)] }), _jsx(DetailList, { variant: "bare", items: [
                                {
                                    key: "left",
                                    label: leftLabel,
                                    value: (_jsx("span", { "data-strong": side(r, "left"), children: value(r.left) })),
                                },
                                {
                                    key: "right",
                                    label: rightLabel,
                                    value: (_jsx("span", { "data-strong": side(r, "right"), children: value(r.right) })),
                                },
                            ] })] }, r.id))) }))] }));
}
