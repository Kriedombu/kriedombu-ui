"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FormGate } from "../behavior/form-gate.js";
import { useReady } from "../behavior/use-ready.js";
import { domProps } from "../core/dom-props.js";
import { RequiredMarkProvider, useRequiredMark, } from "./field-parts.js";
export function FormFrame({ notice, actions, requiredMark, children, onSubmit, onReset, action, method, ref, autoComplete, ...rest }) {
    const inherited = useRequiredMark();
    const ready = useReady();
    const hasAction = action !== undefined;
    const gated = !hasAction && !ready;
    return (_jsx("form", { ...domProps(rest, "form-frame"), className: "kui-form", noValidate: true, ref: ref, onSubmit: (e) => {
            if (!hasAction)
                e.preventDefault();
            onSubmit?.(e);
        }, onReset: onReset, action: action, method: gated
            ? "dialog"
            : (method ?? (typeof action === "string" ? "post" : undefined)), autoComplete: autoComplete, children: _jsxs(FormGate, { value: gated, children: [_jsx("div", { className: "kui-form-notice", "aria-live": "polite", children: notice }), _jsx(RequiredMarkProvider, { value: requiredMark ?? inherited, children: children }), actions && _jsx("div", { className: "kui-form-actions", children: actions })] }) }));
}
/** 폼의 그룹 — 필드 사이 간격과 필수 표시 방식 */
export function FormSection({ title, description, requiredMark, headingLevel = 2, children, ...rest }) {
    const inherited = useRequiredMark();
    const Heading = `h${headingLevel}`;
    return (_jsxs("div", { ...domProps(rest, "form-section"), className: "kui-form-section", children: [title && _jsx(Heading, { className: "kui-form-title", children: title }), description && _jsx("p", { className: "kui-form-text", children: description }), _jsx(RequiredMarkProvider, { value: requiredMark ?? inherited, children: children })] }));
}
