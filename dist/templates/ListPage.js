import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { actionsOf, BandHead, Banded, BodySlot, HeadSlot, NoticeSlot, } from "./page-head.js";
/** 목록 틀 — 왼쪽 필터 칸이 있으면 칸마다 위아래 --sec(필터 칸의 세로선이 머리글 아래부터 닿게 — W2 판정 3-3) */
export function ListPage({ width = "page", header, primaryAction, secondaryActions, notice, loading, filter, children, ...rest }) {
    const actions = actionsOf({ primaryAction, secondaryActions });
    // 띠 머리(header.band — 결정 161 G4)면 머리 줄은 틀 맨 위 화면 폭 띠 안으로(필터 칸 위 — 띠 아래에서 필터 칸 · 결과가 나뉨)
    const band = header?.band ? (_jsx(BandHead, { header: header, actions: actions, width: width })) : null;
    const body = (_jsxs(_Fragment, { children: [band == null && _jsx(HeadSlot, { header: header, actions: actions }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, loading: loading, children: _jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }) })] }));
    return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsx("div", { ...domProps(rest, "list-page"), className: "kui-page", "data-filter": filter ? "" : undefined, children: filter ? (_jsxs(Split, { layout: "filter", children: [_jsx("aside", { ...domProps(filter, "list-filter"), "aria-label": filter.label, className: "kui-list-filter", children: filter.children }), _jsx("div", { className: "kui-page-body", "data-slot": "page-body", children: body })] })) : (body) }) }) }));
}
/** 왼쪽 필터 칸이 숨는 폭(목록 틀 760 아래)에서만 보이는 자리 — 검색 줄 안의 필터 서랍 단추를 담는다.
 *  94 FilterToggle과 같은 것(목록 틀 밖 Split filter에도 쓰는 이름 — 결정 162 G23-1) — 칸 질의 kui-filter 하나로 칸과 함께 바뀐다 */
export function ListPageFilterToggle({ children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "list-filter-toggle"), className: "kui-filter-toggle", children: children }));
}
