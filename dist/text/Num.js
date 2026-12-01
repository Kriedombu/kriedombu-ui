"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function Num({ children, isStrong = false, ...rest }) {
    return (_jsx("span", { ...domProps(rest), "data-slot": "num", "data-strong": isStrong ? "" : undefined, className: "kui-num", children: children }));
}
export function EmptyValue({ label, ...rest }) {
    const copy = useCopy();
    return (_jsxs("span", { ...domProps(rest), "data-slot": "empty-value", className: "kui-empty-value", children: [_jsx("span", { "aria-hidden": "true", children: copy.emptyValue }), _jsx("span", { className: "kui-sr-only", children: label ?? copy.empty.value })] }));
}
