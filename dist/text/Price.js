import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
export function Price({ value, label, note, size = "md", isStacked = false, ...rest }) {
    return (_jsxs("p", { ...domProps(rest, "price"), 
        // Chromium은 flex <p>를 접근성 트리에서 빼 이웃 글과 한 줄로 붙는다 — 역할을 적어 문단으로 남긴다(결정 194)
        role: "paragraph", "data-size": size, "data-stacked": isStacked ? "" : undefined, className: "kui-price", children: [label != null && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-price-label", children: label }), _jsx(SrGap, {})] })), _jsx("span", { className: "kui-price-value", children: value }), note != null && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), " ", _jsx("span", { className: "kui-price-note", children: note })] }))] }));
}
