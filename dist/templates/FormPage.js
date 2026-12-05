import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { actionsOf, BodySlot, HeadSlot, NoticeSlot } from "./page-head.js";
/** 폼 틀 — 행동 자리는 두 열이면 머리 오른쪽, 한 열이면 맨 아래 */
export function FormPage({ width = "page", layout = "two", align = "start", header, primaryAction, secondaryActions, notice, loading, aside, children, ...rest }) {
    const actions = actionsOf({ primaryAction, secondaryActions });
    const main = (_jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }));
    const side = aside == null ? null : (_jsx("div", { className: "kui-page-aside", "data-slot": "page-aside", children: aside }));
    if (layout === "one")
        return (_jsx(Container, { size: width, children: _jsx("div", { ...domProps(rest, "form-page"), className: "kui-page", children: _jsxs("div", { className: "kui-form-column", "data-align": align, children: [_jsx(HeadSlot, { header: header }), _jsx(NoticeSlot, { notice: notice }), _jsxs(BodySlot, { header: header, loading: loading, children: [main, side] }), actions] }) }) }));
    return (_jsx(Container, { size: width, children: _jsxs("div", { ...domProps(rest, "form-page"), className: "kui-page", children: [_jsx(HeadSlot, { header: header, actions: actions }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, loading: loading, children: side ? (_jsxs(Split, { layout: "aside", asideWidth: 320, children: [main, side] })) : (main) })] }) }));
}
