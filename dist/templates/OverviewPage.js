import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { actionsOf, BodySlot, HeadSlot, NoticeSlot } from "./page-head.js";
/** 개요 틀 — 머리 · 알림 · 본문을 위에서 아래로 */
export function OverviewPage({ width = "page", header, primaryAction, secondaryActions, notice, loading, children, ...rest }) {
    return (_jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "overview-page"), className: "kui-page", children: [_jsx(HeadSlot, { header: header, actions: actionsOf({ primaryAction, secondaryActions }) }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, loading: loading, children: _jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }) })] }) }));
}
