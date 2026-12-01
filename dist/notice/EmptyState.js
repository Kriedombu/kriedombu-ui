import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
export function EmptyState({ title, description, children, actions, variant = "box", level, ...rest }) {
    const Title = level ? `h${level}` : "p";
    return (_jsxs("div", { ...domProps(rest), "data-slot": "empty-state", "data-variant": variant, className: "kui-empty", children: [_jsx(Title, { className: "kui-empty-title", children: title }), description && _jsx("p", { className: "kui-empty-text", children: description }), children && _jsx("div", { className: "kui-empty-more", children: children }), actions && _jsx("div", { className: "kui-empty-actions", children: actions })] }));
}
