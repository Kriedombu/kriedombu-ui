"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { RequiredMarkProvider, useRequiredMark, } from "./field-parts.js";
export function FormFrame({ notice, actions, requiredMark, children, onSubmit, onReset, action, method, ref, autoComplete, ...rest }) {
    const inherited = useRequiredMark();
    return (_jsxs("form", { ...domProps(rest), "data-slot": "form-frame", className: "kui-form", noValidate: true, ref: ref, onSubmit: onSubmit, onReset: onReset, action: action, method: method, autoComplete: autoComplete, children: [_jsx("div", { className: "kui-form-notice", "aria-live": "polite", children: notice }), _jsx(RequiredMarkProvider, { value: requiredMark ?? inherited, children: children }), actions && _jsx("div", { className: "kui-form-actions", children: actions })] }));
}
/** 폼의 묶음 — 칸 사이 간격과 필수 표시 방식 */
export function FormSection({ title, description, requiredMark, headingLevel = 2, children, ...rest }) {
    const inherited = useRequiredMark();
    const Heading = `h${headingLevel}`;
    return (_jsxs("div", { ...domProps(rest), "data-slot": "form-section", className: "kui-form-section", children: [title && _jsx(Heading, { className: "kui-form-title", children: title }), description && _jsx("p", { className: "kui-form-text", children: description }), _jsx(RequiredMarkProvider, { value: requiredMark ?? inherited, children: children })] }));
}
