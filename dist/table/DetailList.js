import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 44 DetailList — 이름 - 값 목록(명세 30의 44 · 05 30-14 · 30-21). 서버 컴포넌트에서도 그린다
// auto는 React 컨텍스트가 아니라 CSS로 — 패널(48 · 51 · 53 · 54) 안이면 lined, 밖이면 boxed
// 원본: 대런 웹 kit/detail-list.tsx:10-46 · 어드민 kit/detail-section.tsx:122-140 · 데모 컴포넌트.css:30 · 138 · 158 · 169 · 390 · 466
import { Children } from "react";
import { EmptyValue } from "../text/Num.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { EmptyState } from "../notice/EmptyState.js";
import { TableText } from "./table-text.js";
const blank = (v) => v === null || v === undefined || v === "";
export function DetailRow({ label, value, note, action, isPrintHidden, ...rest }) {
    return (_jsxs("div", { ...domProps(rest), className: "kui-detail-row", "data-print-hide": isPrintHidden ? "" : undefined, children: [_jsx("dt", { className: "kui-detail-name", children: label }), _jsxs("dd", { className: "kui-detail-value", children: [_jsxs("span", { className: "kui-detail-main", children: [_jsx("span", { className: "kui-detail-text", children: blank(value) ? _jsx(EmptyValue, {}) : value }), action && _jsx("span", { className: "kui-detail-action", children: action })] }), note && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-detail-note", children: note })] }))] })] }));
}
export function DetailList({ items, children, variant = "auto", nameWidth, narrow = "two", columns = 3, empty, ...rest }) {
    const count = (items?.length ?? 0) + Children.toArray(children).length;
    return (_jsx("div", { className: "kui-detail-box", children: count === 0 ? (_jsx("div", { ...domProps(rest, "detail-list"), "data-empty": "", children: empty ?? (_jsx(EmptyState, { variant: "line", title: _jsx(TableText, { pick: "list.emptyNone" }) })) })) : (_jsxs("dl", { ...domProps(rest, "detail-list"), "data-variant": variant, "data-narrow": narrow, "data-columns": variant === "columns" ? columns : undefined, "data-fixed": nameWidth ? "" : undefined, className: "kui-detail", style: nameWidth
                ? { "--kui-detail-name": nameWidth }
                : undefined, children: [items?.map(({ key, ...it }, i) => (_jsx(DetailRow, { ...it }, key ?? i))), children] })) }));
}
