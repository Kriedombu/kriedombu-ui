import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { PageAside } from "./page-aside.js";
import { actionsOf, BandHead, Banded, BodySlot, HeadSlot, NoticeSlot, } from "./page-head.js";
/** 폼 템플릿 — 액션 위치는 두 열이면 헤더 오른쪽, 한 열이면 맨 아래 */
export function FormPage({ width = "page", layout = "two", align = "start", header, primaryAction, secondaryActions, notice, loading, aside, asideSticky = false, children, ...rest }) {
    // 폼의 [취소][저장]은 늘 보인다 — 「더보기」로 접지 않음(제출은 메뉴 항목이 아님)
    const actions = actionsOf({ primaryAction, secondaryActions, fold: false });
    const main = (_jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }));
    const side = aside == null ? null : (_jsx(PageAside, { sticky: layout === "two" && asideSticky, children: aside }));
    // 밴드 헤더(header.band)면 헤더 행은 템플릿 맨 위 화면 너비 밴드 안으로. 한 열이면 밴드 안 헤더도 같은 열(560 · start | center), 액션은 그대로 맨 아래
    const band = !header?.band ? null : layout === "one" ? (_jsx(BandHead, { header: header, width: width, column: align })) : (_jsx(BandHead, { header: header, actions: actions, width: width }));
    if (layout === "one")
        return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsx("div", { ...domProps(rest, "form-page"), className: "kui-page", children: _jsxs("div", { className: "kui-form-column", "data-align": align, children: [band == null && _jsx(HeadSlot, { header: header }), _jsx(NoticeSlot, { notice: notice }), _jsxs(BodySlot, { header: header, loading: loading, children: [main, side] }), actions] }) }) }) }));
    return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "form-page"), className: "kui-page", children: [band == null && _jsx(HeadSlot, { header: header, actions: actions }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, loading: loading, children: side ? (_jsxs(Split, { layout: "aside", asideWidth: 320, children: [main, side] })) : (main) })] }) }) }));
}
