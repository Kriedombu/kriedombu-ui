import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { HeadSlot } from "./page-head.js";
/** 목록 옆 상세 템플릿 */
export function ListDetailPage({ header, list, detail, showDetail = false, announce, ref, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "list-detail-page"), ref: ref, className: "kui-list-detail", "data-show-detail": showDetail ? "" : undefined, children: _jsxs("div", { className: "kui-list-detail-grid", "data-panel": detail ? "" : undefined, children: [_jsx("div", { className: "kui-list-detail-head", "data-slot": "page-head-cell", children: _jsx(HeadSlot, { header: header }) }), _jsx("p", { role: "status", className: "kui-sr-only", children: announce }), _jsx("div", { tabIndex: list.isEmpty ? undefined : 0, role: "region", "aria-label": list.label, "data-slot": "list-detail-list", className: "kui-list-detail-list", children: list.children }), detail && (_jsx("section", { ...domProps(detail, "list-detail-panel"), "aria-label": detail.label, className: "kui-list-detail-panel", children: detail.children }))] }) }));
}
