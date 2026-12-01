"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 55 Banner — 배너 띠(block) · 얇은 안내 띠(strip)(명세 40의 55 · 05 40-18)
// 원본: 대런 웹 components/site/demo-bar.tsx:20-83(띠) · components/home/home-sections.tsx:57-92(배너)
import { ExternalLink } from "lucide-react";
import { useId, useRef } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { usePageVar } from "../layout/page-vars.js";
import { Truncate } from "../text/Truncate.js";
function Strip({ text, shortText, action, ...rest }) {
    const copy = useCopy();
    const ref = useRef(null);
    const hintId = useId();
    // 문서 흐름 안이고 고정하지 않는다 — 셸 밖 최소 높이에서만 뺀다(--kui-top-h)
    usePageVar("--kui-top-h", ref);
    const { variant: _v, ...dom } = rest;
    void _v;
    const hint = action?.hint ?? (action?.isNewTab ? copy.link.newTab : "");
    return (_jsx("div", { ref: ref, "data-slot": "banner", "data-variant": "strip", className: "kui-strip-box", "data-print-hide": "", children: _jsxs("div", { ...domProps(dom), role: "note", className: "kui-strip", children: [_jsx("span", { className: "kui-strip-text", "data-when": "wide", children: _jsx(Truncate, { children: text }) }), _jsx("span", { className: "kui-strip-text", "data-when": "narrow", children: _jsx(Truncate, { children: shortText ?? text }) }), action && (_jsxs(AppLink, { href: action.href, className: "kui-strip-link", "data-slot": "banner-link", "aria-describedby": hint ? hintId : undefined, title: action.hint, ...(action.isNewTab && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                    }), children: [action.label, action.isNewTab && _jsx(ExternalLink, { "aria-hidden": "true" }), hint && (_jsx("span", { id: hintId, hidden: true, children: hint }))] }))] }) }));
}
export function Banner(props) {
    if (props.variant === "strip")
        return _jsx(Strip, { ...props });
    const { title, description, href, headingLevel = 2, variant: _v, ...rest } = props;
    void _v;
    const Heading = `h${headingLevel}`;
    const body = (_jsxs(_Fragment, { children: [_jsx(Heading, { className: "kui-banner-title", children: title }), description && _jsx("div", { className: "kui-banner-text", children: description })] }));
    if (href)
        return (_jsx(AppLink, { ...domProps(rest), href: href, "data-slot": "banner", "data-variant": "block", className: "kui-banner", children: body }));
    return (_jsx("div", { ...domProps(rest), "data-slot": "banner", "data-variant": "block", className: "kui-banner", children: body }));
}
