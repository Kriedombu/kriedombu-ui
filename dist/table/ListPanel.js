"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Panel } from "../card/Panel.js";
import { FilterChips } from "../choice/FilterChips.js";
import { domProps } from "../core/dom-props.js";
import { SearchScope } from "../input/search-scope.js";
export function ListPanel({ searchLabel, toolbar, sort, conditions, total, allTotal, unit, isLoading = false, children, pagination, ...rest }) {
    return (_jsx(Panel, { ...domProps(rest), as: "div", children: _jsxs("div", { "data-slot": "list-panel", className: "kui-listing", children: [_jsxs("div", { role: "search", "aria-label": searchLabel, className: "kui-listing-tools", "data-print-hide": "", children: [_jsx(SearchScope, { children: toolbar }), sort && _jsx("div", { className: "kui-listing-sort", children: sort })] }), _jsx("div", { className: "kui-listing-conds", children: _jsx(FilterChips, { ...conditions, items: conditions?.items ?? [], total: total, allTotal: allTotal, unit: unit, isLoading: isLoading }) }), _jsx("div", { className: "kui-listing-body", "aria-busy": isLoading || undefined, children: children }), pagination] }) }));
}
