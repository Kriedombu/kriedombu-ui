import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BackButton } from "../button/BackButton.js";
import { domProps } from "../core/dom-props.js";
import { PrevNext } from "../nav/PrevNext.js";
import { Truncate } from "../text/Truncate.js";
/** 문서 + 패널 틀 */
export function DocumentPage({ width = "full", bar, children, ...rest }) {
    return (_jsx("div", { className: "kui-doc-page", children: _jsxs("div", { ...domProps(rest, "document-page"), className: "kui-doc-frame", "data-width": width, children: [_jsxs("div", { className: "kui-doc-bar", "data-slot": "document-bar", children: [_jsxs("span", { className: "kui-doc-back", "data-slot": "document-back", children: [_jsx("span", { className: "kui-doc-back-wide", children: _jsx(BackButton, { href: bar.back.href, label: bar.back.label }) }), _jsx("span", { className: "kui-doc-back-narrow", children: _jsx(BackButton, { href: bar.back.href, label: bar.back.label, iconOnly: true }) })] }), _jsx("h1", { className: "kui-doc-title", children: _jsx(Truncate, { children: bar.title }) }), bar.pager && _jsx(PrevNext, { ...bar.pager })] }), _jsx("div", { className: "kui-doc-body", "data-slot": "document-body", children: children })] }) }));
}
