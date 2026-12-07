import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { PageAside } from "./page-aside.js";
import { actionsOf, BandHead, Banded, BodySlot, HeadSlot, NoticeSlot, } from "./page-head.js";
/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸. 따라옴(sticky)은 옆칸 자리째 — asideSticky */
export function DetailPage({ width = "page", header, primaryAction, secondaryActions, notice, loading, aside, asideWidth = 320, asideSticky = false, children, ...rest }) {
    const main = (_jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }));
    const actions = actionsOf({ primaryAction, secondaryActions });
    // 띠 머리(header.band — 결정 161 G4)면 머리 줄은 틀 맨 위 화면 폭 띠 안으로
    const band = header?.band ? (_jsx(BandHead, { header: header, actions: actions, width: width })) : null;
    return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "detail-page"), className: "kui-page", children: [band == null && _jsx(HeadSlot, { header: header, actions: actions }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, loading: loading, children: aside == null ? (main) : (_jsxs(Split, { layout: asideWidth === "half" ? "half" : "aside", asideWidth: asideWidth === "half" ? undefined : asideWidth, children: [main, _jsx(PageAside, { sticky: asideSticky, width: asideWidth, children: aside })] })) })] }) }) }));
}
