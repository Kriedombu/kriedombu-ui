import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { actionsOf, BodySlot, HeadSlot, NoticeSlot } from "./page-head.js";
/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸. 칸은 줄 높이까지 늘어나 안의 판이 따라올(sticky) 자리를 가진다 */
export function DetailPage({ width = "page", header, primaryAction, secondaryActions, notice, loading, aside, asideWidth = 320, children, ...rest }) {
    const main = (_jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }));
    return (_jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "detail-page"), className: "kui-page", children: [_jsx(HeadSlot, { header: header, actions: actionsOf({ primaryAction, secondaryActions }) }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, loading: loading, children: aside == null ? (main) : (_jsxs(Split, { layout: asideWidth === "half" ? "half" : "aside", asideWidth: asideWidth === "half" ? undefined : asideWidth, children: [main, _jsx("div", { className: "kui-page-aside", "data-slot": "page-aside", "data-width": asideWidth, children: aside })] })) })] }) }));
}
