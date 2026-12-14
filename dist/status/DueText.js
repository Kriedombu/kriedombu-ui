import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 74 남은 날 — 글은 앱이 서버 시각 하나로 만든다(화면마다 다르지 않게). 컴포넌트는 시계를 보지 않는다
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
export function DueText({ text, tone = "later", icon: Icon = null, ...rest }) {
    return (_jsxs("span", { ...domProps(rest, "due-text"), "data-tone": tone, className: "kui-due", children: [Icon && _jsx(Icon, { size: 14, "aria-hidden": true }), _jsx(SrGap, {}), _jsx("span", { children: text }), _jsx(SrGap, {})] }));
}
