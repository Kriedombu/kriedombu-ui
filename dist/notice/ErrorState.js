"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 68 오류 · 없음 · 권한 — 대런 어드민 error-frame.tsx(page) · problem-body.tsx(block). 메시지 · 스택 · 코드값은 보이지 않는다
// 4A 전체 페이지 안내(70)의 완료 형태도 이 템플릿 — 위 작은 글(overline) · 셸 안 최소 420(inShell — 대런 어드민 result.tsx InlineResult)
import { useEffect, useRef } from "react";
import { RetryButton } from "../button/RetryButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function ErrorState({ variant = "block", code, title, description, actions, onRetry, retryLabel, retryIconPlacement, level = variant === "page" ? 1 : 2, live = false, overline, inShell = false, children, focusTitle = false, ...rest }) {
    const titleRef = useRef(null);
    useEffect(() => {
        if (focusTitle)
            titleRef.current?.focus({ preventScroll: true });
    }, [focusTitle]);
    const copy = useCopy().errorState;
    const key = code === undefined ? undefined : String(code);
    const known = key === "404" || key === "403" || key === "500" ? copy[key] : undefined;
    const text = description ?? known?.description;
    const Title = `h${level}`;
    return (_jsx("section", { ...domProps(rest, "error-state"), "data-variant": variant, "data-in-shell": variant === "page" && inShell ? "" : undefined, role: live ? "alert" : undefined, className: "kui-error", children: _jsxs("div", { className: "kui-error-in", children: [key && (_jsx("p", { className: "kui-error-code", "aria-hidden": "true", children: key })), overline != null && overline !== false && (_jsx("p", { className: "kui-error-overline", children: overline })), _jsxs(Title, { ref: titleRef, className: "kui-error-title", tabIndex: focusTitle ? -1 : undefined, children: [key && _jsx("span", { className: "kui-sr-only", children: copy.prefix(key) }), title ?? known?.title ?? copy.unknown] }), text && _jsx("p", { className: "kui-error-text", children: text }), children != null && children !== false && (_jsx("div", { className: "kui-error-more", children: children })), (actions || onRetry) && (_jsxs("div", { className: "kui-error-actions", children: [actions, onRetry && (_jsx(RetryButton, { "data-error-retry": "", variant: variant === "page" ? "primary" : "outline", label: retryLabel, iconPlacement: retryIconPlacement, onRetry: onRetry }))] }))] }) }));
}
