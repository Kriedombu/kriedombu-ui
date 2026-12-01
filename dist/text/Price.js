import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
export function Price({ value, label, note, size = "md", isStacked = false, ...rest }) {
    return (_jsxs("p", { ...domProps(rest), "data-slot": "price", "data-size": size, "data-stacked": isStacked ? "" : undefined, className: "kui-price", children: [label != null && _jsx("span", { className: "kui-price-label", children: label }), _jsx("span", { className: "kui-price-value", children: value }), note != null && (_jsxs(_Fragment, { children: [" ", _jsx("span", { className: "kui-price-note", children: note })] }))] }));
}
