import { jsx as _jsx } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
/** 페이지 너비와 좌우 여백 — 이름 kui의 컨테이너를 연다(안의 컴포넌트가 이 너비로 바뀐다). 위아래 여백은 화면이 준다 */
export function Container({ size = "page", as: Tag = "div", children, ...rest }) {
    return (_jsx(Tag, { ...domProps(rest, "container"), "data-size": size, className: "kui-container", children: children }));
}
/** 세로 스택 */
export function Stack({ gap = "item", children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "stack"), "data-gap": gap, className: "kui-stack", children: children }));
}
/** 가로 행 */
export function Row({ gap = "tight", align = "center", justify = "start", isWrap = true, collapseBelow, children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "row"), "data-gap": gap, "data-align": align, "data-justify": justify, "data-wrap": isWrap ? "" : undefined, "data-collapse": collapseBelow, className: "kui-row", children: children }));
}
/** Row 안 한 칸 — 칸이 늘어나고 줄어드는 방식을 정한다(Braid Columns의 Column width 「content」 · 「fill」). 칸 사이는 Row의 gap */
export function RowItem({ width = "auto", children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "row-item"), "data-width": width, className: "kui-row-item", children: children }));
}
