"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AppLink } from "../behavior/aria-router.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function Footer({ children, links, label, ...rest }) {
    const copy = useCopy();
    return (_jsxs("footer", { ...domProps(rest), "data-slot": "site-footer", className: "kui-site-footer", children: [_jsx("div", { className: "kui-site-footer-body", children: children }), links && links.length > 0 && (_jsx("nav", { "aria-label": label ?? copy.footer.label, className: "kui-site-footer-nav", children: _jsx("ul", { className: "kui-site-footer-links", children: links.map((l) => (_jsx("li", { children: _jsx(AppLink, { href: l.href, className: "kui-site-footer-link", children: l.label }) }, l.href + l.label))) }) }))] }));
}
