import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BackButton } from "../button/BackButton.js";
import { domProps } from "../core/dom-props.js";
export function PageHead({ title, level = 1, overline, badge, originalName, description, meta, back, actions, ...rest }) {
    const H = `h${level}`;
    return (_jsxs("div", { ...domProps(rest), "data-slot": "page-head", className: "kui-page-head", children: [back && (_jsx("span", { className: "kui-page-back", children: _jsx(BackButton, { href: back.href, label: back.label }) })), _jsxs("div", { className: "kui-page-text", children: [overline != null && _jsx("p", { className: "kui-page-overline", children: overline }), _jsxs("div", { className: "kui-page-line", children: [_jsx(H, { className: "kui-page-title", children: title }), badge != null && _jsx("span", { className: "kui-page-badge", children: badge })] }), originalName && (_jsx("p", { className: "kui-page-sub", lang: originalName.lang, children: originalName.text })), description != null && _jsx("p", { className: "kui-page-sub", children: description }), meta != null && (_jsx("p", { className: "kui-page-sub", "data-num": "", children: meta }))] }), actions != null && (_jsx("div", { className: "kui-page-actions", "data-print-hide": "", children: actions }))] }));
}
export function SectionHead({ title, level = 2, description, action, ...rest }) {
    const H = `h${level}`;
    return (_jsxs("div", { ...domProps(rest), "data-slot": "section-head", className: "kui-section-head", children: [_jsxs("div", { className: "kui-section-text", children: [_jsx(H, { className: "kui-section-title", children: title }), description != null && (_jsx("p", { className: "kui-section-desc", children: description }))] }), action != null && _jsx("div", { className: "kui-section-action", children: action })] }));
}
