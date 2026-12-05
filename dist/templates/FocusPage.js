import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
/** 가운데 한 장 틀 — 셸 없는 틀(PlainFrame) 안에 둔다 */
export function FocusPage({ layout = "center", aside, children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "focus-page"), className: "kui-focus-page", children: _jsxs("div", { className: "kui-focus-grid", "data-layout": layout, children: [layout === "split" && aside && (_jsx("section", { ...domProps(aside, "focus-aside"), "aria-label": aside.label, className: "kui-focus-aside", children: aside.children })), _jsx("div", { className: "kui-focus-cell", children: _jsx("div", { className: "kui-focus-main", "data-slot": "focus-main", children: children }) })] }) }));
}
