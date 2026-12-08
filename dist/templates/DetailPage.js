import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { PageAside, PageMain } from "./page-aside.js";
import { actionsOf, BandHead, Banded, BodySlot, HeadSlot, NoticeSlot, } from "./page-head.js";
/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸(머리는 옆칸 맨 위에도 — headerAt). 따라옴(sticky)은 칸 자리째 — asideSticky · mainSticky */
export function DetailPage({ width = "page", header, headerAt = "top", primaryAction, secondaryActions, notice, loading, aside, asideWidth = 320, asideSticky = false, mainSticky = false, children, ...rest }) {
    // 본문 칸 따라옴은 옆칸이 있는 두 열에서만(한 열 · 옆칸 없음은 따라오지 않음 — G7-6과 같은 잣대)
    const main = (_jsx(PageMain, { sticky: mainSticky && aside != null, children: children }));
    const actions = actionsOf({ primaryAction, secondaryActions });
    // 옆칸 머리(headerAt "aside" — 결정 162 G16)는 옆칸이 있을 때만 — 머리 줄은 옆칸 맨 위(행동 없음)
    const atAside = headerAt === "aside" && aside != null && header != null;
    // 띠 머리(header.band — 결정 161 G4)면 머리 줄은 틀 맨 위 화면 폭 띠 안으로(위 머리일 때만)
    const top = atAside ? undefined : header;
    const band = top?.band ? (_jsx(BandHead, { header: top, actions: actions, width: width })) : null;
    return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "detail-page"), className: "kui-page", children: [band == null && !atAside && (_jsx(HeadSlot, { header: header, actions: actions })), _jsx(NoticeSlot, { notice: notice }), atAside && loading && (_jsx("h1", { className: "kui-sr-only", "data-slot": "page-title", children: header.title })), _jsx(BodySlot, { header: header, loading: loading, children: aside == null ? (main) : (_jsxs(Split, { layout: asideWidth === "half" ? "half" : "aside", asideWidth: asideWidth === "half" ? undefined : asideWidth, children: [main, _jsx(PageAside, { sticky: asideSticky, width: asideWidth, head: atAside && !loading ? (_jsx(HeadSlot, { header: header })) : undefined, children: aside })] })) })] }) }) }));
}
