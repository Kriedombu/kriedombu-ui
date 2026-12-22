import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { StatusIcon } from "./StatusIcon.js";
export function StatusBadge({ tone = "neutral", icon: Icon, size = "md", children, ...rest }) {
    // 아이콘 크기는 CSS가 정한다(md 12 · lg 16 · xl 글 크기 --kui-display-7 — StatusIcon 크기 단계에 28이 없음). 속성은 CSS 전 그림 크기
    const iconSize = size === "md" ? 12 : 16;
    return (_jsxs("span", { ...domProps(rest, "status-badge"), "data-tone": tone, "data-size": size === "md" ? undefined : size, className: "chip chip--soft kui-badge", children: [Icon ? (_jsx(Icon, { size: iconSize, "aria-hidden": true })) : Icon === undefined && tone !== "neutral" ? (_jsx(StatusIcon, { kind: tone, size: iconSize, narrow: true })) : null, _jsx(SrGap, {}), _jsx("span", { className: "chip__label kui-badge-label", children: children }), _jsx(SrGap, {})] }));
}
/** 태그 — 상태가 아닌 짧은 말(분류 · 날짜 · 횟수) */
export function Tag({ children, ...rest }) {
    return (_jsxs("span", { ...domProps(rest, "tag"), className: "kui-tag", children: [_jsx(SrGap, {}), children, _jsx(SrGap, {})] }));
}
