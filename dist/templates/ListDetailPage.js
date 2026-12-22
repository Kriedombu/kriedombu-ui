import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { actionsOf, hasContent, HeadSlot, NoticeSlot } from "./page-head.js";
/** 목록 옆 상세 템플릿 */
export function ListDetailPage({ header, primaryAction, secondaryActions, notice, list, detail, showDetail = false, announce, ref, ...rest }) {
    const actions = actionsOf({ primaryAction, secondaryActions });
    const hasNotice = hasContent(notice);
    return (_jsx("div", { ...domProps(rest, "list-detail-page"), ref: ref, className: "kui-list-detail", "data-show-detail": showDetail ? "" : undefined, children: _jsxs("div", { className: "kui-list-detail-grid", "data-panel": detail ? "" : undefined, "data-notice": hasNotice ? "" : undefined, children: [_jsx("div", { className: "kui-list-detail-head", "data-slot": "page-head-cell", children: _jsx(Container, { size: "full", children: _jsx(HeadSlot, { header: header, actions: actions }) }) }), hasNotice && (_jsx("div", { className: "kui-list-detail-notice", "data-slot": "list-detail-notice", children: _jsx(NoticeSlot, { notice: notice }) })), _jsx("p", { role: "status", className: "kui-sr-only", children: announce }), _jsx("div", { tabIndex: list.isEmpty ? undefined : 0, role: "region", "aria-label": list.label, "data-slot": "list-detail-list", className: "kui-list-detail-list", children: list.children }), detail && (_jsx("section", { ...domProps(detail, "list-detail-panel"), "aria-label": detail.label, className: "kui-list-detail-panel", "data-variant": detail.variant ?? "inset", children: detail.children }))] }) }));
}
