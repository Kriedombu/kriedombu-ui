"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { AppLink } from "../behavior/aria-router.js";
import { useCut } from "../choice/use-cut.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { Truncate } from "../text/Truncate.js";
/** 이름 셀 링크 — 미리 불러오기를 끈다(목록만 열어도 「조회」 기록이 남던 것 — 대런 :291) */
export function CellLink({ href, children, title, label, replace = false, ...rest }) {
    const [cutRef, isCut] = useCut(children);
    return (_jsx(Tooltip, { content: title ?? children, describes: false, isDisabled: !isCut, children: _jsx(AppLink, { ...domProps(rest, "cell-link"), href: href, prefetch: false, replace: replace || undefined, scroll: replace ? false : undefined, "aria-label": label, className: "kui-cell-link", children: _jsx("span", { ref: cutRef, className: "kui-cell-link-text", children: children }) }) }));
}
/** 한 줄 말줄임(최대 16rem) — 잘렸을 때만 툴팁, 포커스를 받아 키보드로도 연다 */
export function CellText({ children, maxWidth = "16rem", ...rest }) {
    return (_jsx(Truncate, { ...rest, maxWidth: maxWidth, children: children }));
}
/** 두 줄 셀 — 첫 줄 본문, 둘째 줄 보조(줄바꿈이 기본, isSubTruncated면 말줄임) */
export function CellStack({ children, sub, isSubTruncated = false, ...rest }) {
    return (_jsxs("span", { ...domProps(rest, "cell-stack"), className: "kui-cell-stack", children: [_jsx("span", { className: "kui-cell-stack-main", children: children }), sub !== undefined && sub !== null && sub !== "" && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-cell-stack-sub", "data-cut": isSubTruncated ? "" : undefined, children: sub })] }))] }));
}
/** 값 + 셀 오른쪽 끝의 작은 링크(행마다 같은 위치) — 링크는 인쇄에서 숨긴다 */
export function CellEnd({ children, action, ...rest }) {
    return (_jsxs("span", { ...domProps(rest, "cell-end"), className: "kui-cell-end", children: [_jsx("span", { className: "kui-cell-end-value", children: children }), action && (_jsx("span", { className: "kui-cell-end-action", "data-print-hide": "", children: action }))] }));
}
