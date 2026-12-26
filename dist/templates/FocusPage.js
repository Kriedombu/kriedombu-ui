import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Panel } from "../card/Panel.js";
import { domProps } from "../core/dom-props.js";
import { NoticeSlot } from "./page-head.js";
/** 패널 안 맨 위 헤더 — 숨은 제목이면 읽는 프로그램만 읽는 h1 하나 */
function FocusHead({ header }) {
    if (header.isHidden)
        return (_jsx("h1", { ...domProps(header, "page-title"), className: "kui-sr-only", children: header.title }));
    return (_jsxs("div", { ...domProps(header, "focus-head"), className: "kui-focus-head", children: [_jsx("h1", { className: "kui-page-title", "data-slot": "page-title", children: header.title }), header.description != null && (_jsx("p", { className: "kui-page-sub", children: header.description }))] }));
}
/** 가운데 패널 템플릿 — 셸 없는 템플릿(PlainFrame) 안에 둔다 */
export function FocusPage({ layout = "center", aside, header, top, notice, bottom, children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "focus-page"), className: "kui-focus-page", children: _jsxs("div", { className: "kui-focus-grid", "data-layout": layout, children: [layout === "split" && aside && (_jsx("section", { ...domProps(aside, "focus-aside"), "aria-label": aside.label, className: "kui-focus-aside", children: aside.children })), _jsx("div", { className: "kui-focus-cell", children: _jsxs("div", { className: "kui-focus-main", "data-slot": "focus-main", children: [top, _jsx(NoticeSlot, { notice: notice }), header ? (_jsxs(Panel, { as: "div", children: [_jsx(FocusHead, { header: header }), children] })) : (children), bottom != null && bottom !== false && (_jsx("div", { "data-slot": "focus-bottom", children: bottom }))] }) })] }) }));
}
