import { jsx as _jsx } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
/** 쪽 폭과 좌우 여백 — 이름 kui의 컨테이너를 연다(안의 부품이 이 폭으로 바뀐다). 위아래 여백은 화면이 준다 */
export function Container({ size = "page", as: Tag = "div", children, ...rest }) {
    return (_jsx(Tag, { ...domProps(rest, "container"), "data-size": size, className: "kui-container", children: children }));
}
/** 세로 쌓기 */
export function Stack({ gap = "item", children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "stack"), "data-gap": gap, className: "kui-stack", children: children }));
}
/** 가로 줄 */
export function Row({ gap = "tight", align = "center", justify = "start", isWrap = true, collapseBelow, children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "row"), "data-gap": gap, "data-align": align, "data-justify": justify, "data-wrap": isWrap ? "" : undefined, "data-collapse": collapseBelow, className: "kui-row", children: children }));
}
