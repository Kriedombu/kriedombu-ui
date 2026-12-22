import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BottomStrip } from "../card/Banner.js";
import { domProps } from "../core/dom-props.js";
/** 셸 없는 템플릿 */
export function PlainFrame({ footer, children, ...rest }) {
    return (_jsxs("main", { ...domProps(rest, "plain-frame"), id: "main", tabIndex: -1, className: "kui-plain-frame", "data-footer": footer ? "" : undefined, children: [children, footer && (_jsxs("div", { ...domProps(footer, "plain-frame-footer"), className: "kui-plain-foot", children: [footer.children != null && (_jsx("div", { className: "kui-plain-foot-line", children: footer.children })), footer.strip && (_jsx(BottomStrip, { "aria-label": footer.strip.label, text: footer.strip.text, shortText: footer.strip.shortText, action: footer.strip.action, "data-slot": "plain-frame-strip" }))] }))] }));
}
