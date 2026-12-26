import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { PageAside, PageMain } from "./page-aside.js";
import { actionsOf, BandHead, Banded, BodySlot, HeadSlot, NoticeSlot, } from "./page-head.js";
/** 상세 템플릿 — 헤더 · 얼럿 아래 본문과 사이드 영역(헤더는 사이드 영역 맨 위에도 — headerAt). sticky는 영역째 — asideSticky · mainSticky */
export function DetailPage({ width = "page", header, headerAt = "top", primaryAction, secondaryActions, notice, loading, aside, asideWidth = 320, asideSticky = false, mainSticky = false, children, ...rest }) {
    // 본문 영역 sticky는 사이드 영역이 있는 두 열에서만(한 열 · 사이드 영역 없음은 sticky가 아님 — page-aside.tsx와 같은 기준)
    const main = (_jsx(PageMain, { sticky: mainSticky && aside != null, children: children }));
    const actions = actionsOf({ primaryAction, secondaryActions });
    // 사이드 영역 헤더(headerAt "aside")는 사이드 영역이 있을 때만 — 헤더 행은 사이드 영역 맨 위(액션 없음)
    const atAside = headerAt === "aside" && aside != null && header != null;
    // 밴드 헤더(header.band)면 헤더 행은 템플릿 맨 위 화면 너비 밴드 안으로(위 헤더일 때만)
    const top = atAside ? undefined : header;
    const band = top?.band ? (_jsx(BandHead, { header: top, actions: actions, width: width })) : null;
    return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "detail-page"), className: "kui-page", children: [band == null && !atAside && (_jsx(HeadSlot, { header: header, actions: actions })), _jsx(NoticeSlot, { notice: notice }), atAside && loading && (_jsx("h1", { ...domProps(header, "page-title"), className: "kui-sr-only", children: header.title })), _jsx(BodySlot, { header: header, loading: loading, children: aside == null ? (main) : (_jsxs(Split, { layout: asideWidth === "half" ? "half" : "aside", asideWidth: asideWidth === "half" ? undefined : asideWidth, children: [main, _jsx(PageAside, { sticky: asideSticky, width: asideWidth, head: atAside && !loading ? (_jsx(HeadSlot, { header: header })) : undefined, children: aside })] })) })] }) }) }));
}
