import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { StatusIcon } from "./StatusIcon.js";
export function StatusBadge({ tone = "neutral", icon: Icon, children, ...rest }) {
    return (_jsxs("span", { ...domProps(rest, "status-badge"), "data-tone": tone, className: "chip chip--soft kui-badge", children: [Icon ? (_jsx(Icon, { size: 12, "aria-hidden": true })) : Icon === undefined && tone !== "neutral" ? (_jsx(StatusIcon, { kind: tone, size: 12, narrow: true })) : null, _jsx(SrGap, {}), _jsx("span", { className: "chip__label kui-badge-label", children: children }), _jsx(SrGap, {})] }));
}
/** 꼬리표 — 상태가 아닌 짧은 말(분류 · 날짜 · 횟수) */
export function Tag({ children, ...rest }) {
    return (_jsxs("span", { ...domProps(rest, "tag"), className: "kui-tag", children: [_jsx(SrGap, {}), children, _jsx(SrGap, {})] }));
}
