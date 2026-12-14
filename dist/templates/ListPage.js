import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Split } from "../layout/Grid.js";
import { actionsOf, BandHead, Banded, BodySlot, HeadSlot, NoticeSlot, } from "./page-head.js";
/** 목록 템플릿 — 왼쪽 필터 영역이 있으면 열마다 위아래 --sec(필터 영역의 세로선이 헤더 아래부터 닿게) */
export function ListPage({ width = "page", header, primaryAction, secondaryActions, notice, loading, filter, children, ...rest }) {
    const actions = actionsOf({ primaryAction, secondaryActions });
    // 밴드 헤더(header.band)면 헤더 행은 템플릿 맨 위 화면 너비 밴드 안으로(필터 영역 위 — 밴드 아래에서 필터 영역 · 결과가 나뉨)
    const band = header?.band ? (_jsx(BandHead, { header: header, actions: actions, width: width })) : null;
    const body = (_jsxs(_Fragment, { children: [band == null && _jsx(HeadSlot, { header: header, actions: actions }), _jsx(NoticeSlot, { notice: notice }), _jsx(BodySlot, { header: header, loading: loading, children: _jsx("div", { className: "kui-page-main", "data-slot": "page-main", children: children }) })] }));
    return (_jsx(Banded, { band: band, children: _jsx(Container, { size: width, children: _jsx("div", { ...domProps(rest, "list-page"), className: "kui-page", "data-filter": filter ? "" : undefined, children: filter ? (_jsxs(Split, { layout: "filter", children: [_jsx("aside", { ...domProps(filter, "list-filter"), "aria-label": filter.label, className: "kui-list-filter", children: filter.children }), _jsx("div", { className: "kui-page-body", "data-slot": "page-body", children: body })] })) : (body) }) }) }));
}
/** 왼쪽 필터 영역이 숨는 너비(목록 템플릿 760 아래)에서만 보이는 영역 — 검색 줄 안의 필터 드로어 버튼을 담는다.
 *  94 FilterToggle과 같은 것(목록 템플릿 밖 Split filter에도 쓰는 이름) — 컨테이너 쿼리 kui-filter 하나로 필터 영역과 함께 바뀐다 */
export function ListPageFilterToggle({ children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "list-filter-toggle"), className: "kui-filter-toggle", children: children }));
}
