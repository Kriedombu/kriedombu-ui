import { jsx as _jsx } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { ScrollShadow } from "../layout/ScrollShadow.js";
function ProseRoot({ children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "prose"), className: "kui-prose", children: children }));
}
/** 줄바꿈을 그대로(메일 초안 · 공지 본문) */
function Pre({ children, ...rest }) {
    return (_jsx("p", { ...domProps(rest, "prose-pre"), className: "kui-prose-pre", children: children }));
}
/** 글 표 — 좁으면 가로로 스크롤한다(넘칠 때만 Tab이 서는 영역). 헤더 셀의 scope는 앱이 단다 */
function Table({ label, children, ...rest }) {
    return (_jsx(ScrollShadow, { ...rest, label: label, children: _jsx("table", { className: "kui-prose-table", children: children }) }));
}
export const Prose = Object.assign(ProseRoot, { Pre, Table });
