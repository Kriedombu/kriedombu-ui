"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Spinner } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
/** 단추 안의 도는 표시 — 아무것도 읽지 않는다(단추가 읽는다) */
export function BusyDot() {
    return (_jsx("span", { className: "kui-busy-dot", "data-busy-mark": "", "aria-hidden": "true", children: _jsx(Spinner, { size: "sm", color: "current", role: "presentation", "aria-label": "" }) }));
}
export function BusyMark({ label, isVisible = true, ...rest }) {
    return (_jsx("span", { ...domProps(rest), "data-slot": "busy-mark", className: "kui-busy-mark", ...(label && { role: "status" }), children: isVisible && (_jsxs(_Fragment, { children: [_jsx(BusyDot, {}), label && _jsx("span", { children: label })] })) }));
}
