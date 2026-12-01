"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { RetryButton } from "../button/RetryButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function ErrorState({ variant = "block", code, title, description, actions, onRetry, retryLabel, retryIconPlacement, level = variant === "page" ? 1 : 2, live = false, overline, inShell = false, children, ...rest }) {
    const copy = useCopy().errorState;
    const key = code === undefined ? undefined : String(code);
    const known = key === "404" || key === "403" || key === "500" ? copy[key] : undefined;
    const text = description ?? known?.description;
    const Title = `h${level}`;
    return (_jsx("section", { ...domProps(rest), "data-slot": "error-state", "data-variant": variant, "data-in-shell": variant === "page" && inShell ? "" : undefined, role: live ? "alert" : undefined, className: "kui-error", children: _jsxs("div", { className: "kui-error-in", children: [key && (_jsx("p", { className: "kui-error-code", "aria-hidden": "true", children: key })), overline != null && overline !== false && (_jsx("p", { className: "kui-error-overline", children: overline })), _jsxs(Title, { className: "kui-error-title", children: [key && _jsx("span", { className: "kui-sr-only", children: copy.prefix(key) }), title ?? known?.title ?? copy.unknown] }), text && _jsx("p", { className: "kui-error-text", children: text }), children != null && children !== false && (_jsx("div", { className: "kui-error-more", children: children })), (actions || onRetry) && (_jsxs("div", { className: "kui-error-actions", children: [actions, onRetry && (_jsx(RetryButton, { "data-error-retry": "", variant: variant === "page" ? "primary" : "outline", label: retryLabel, iconPlacement: retryIconPlacement, onRetry: onRetry }))] }))] }) }));
}
