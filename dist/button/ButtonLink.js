import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { ExternalLink } from "lucide-react";
import { CopyText } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { buttonAttrs } from "./attrs.js";
import { LinkRoot } from "./LinkRoot.js";
import { StableLabel } from "./StableLabel.js";
/** 단추 모양의 링크 — 서버 컴포넌트에서도 그린다 */
export function ButtonLink({ href, variant = "primary", tone, size = "md", fullWidth = false, scroll, target, srText, download, onStart, describedBy, startIcon, endIcon, children, ...rest }) {
    const inner = (_jsxs(_Fragment, { children: [startIcon && (_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: startIcon })), _jsx(StableLabel, { children: children }), target && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: _jsx(ExternalLink, { size: 16 }) }), _jsxs("span", { className: "kui-sr-only", children: [" ", srText ?? _jsx(CopyText, { pick: "link.newTab" })] })] })), endIcon && (_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: endIcon }))] }));
    return (_jsx(LinkRoot, { ...domProps(rest), "data-slot": rest["data-slot"] ?? "button-link", ...buttonAttrs({ variant, tone, size, fullWidth }), className: "button kui-button", "aria-describedby": describedBy, href: href, scroll: scroll, download: download, onStart: onStart, target: target, rel: target && "noopener", children: inner }));
}
