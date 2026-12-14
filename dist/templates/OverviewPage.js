import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { actionsOf, BandHead, Banded, BodySlot, HeadSlot, NoticeSlot, } from "./page-head.js";
import { HeroBand } from "./page-hero.js";
/** 개요 템플릿 — 헤더(또는 첫 화면 밴드) · 얼럿 · 본문을 위에서 아래로 */
export function OverviewPage({ width = "page", header, hero, primaryAction, secondaryActions, notice, loading, children, ...rest }) {
    const actions = actionsOf({ primaryAction, secondaryActions });
    const band = hero ? (_jsx(HeroBand, { hero: hero })) : header?.band ? (_jsx(BandHead, { header: header, actions: actions, width: width })) : null;
    return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "overview-page"), className: "kui-page", children: [band == null && _jsx(HeadSlot, { header: header, actions: actions }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, titled: hero != null, loading: loading, children: _jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }) })] }) }) }));
}
