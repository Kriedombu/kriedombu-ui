import { jsx as _jsx } from "react/jsx-runtime";
// 94 CardGrid · Columns · Split — 카드 격자 · 같은 폭 두세 칸 · 본문과 옆칸 · 왼쪽 필터 칸(명세 40의 94 · 묶음 공통 다 · 05 40-1 · 40-26 · 40-27 · W2 판정 3-3 · 4-3)
// 열 수를 적지 않는다 — 화면이 작게 · 보통 · 크게를 고르고 끝까지 채운다(판정 3B). 보는 폭은 화면이 아니라 뿌리(부모) 폭
// 격자가 안 카드의 꼴(cardVariant) · 세로 그림 틀 비율(photoRatio — 결정 161 G10)을 정하고 카드는 따른다(ul의 data-card · data-photo-ratio)
// 서버 컴포넌트에서도 그린다
import { Children } from "react";
import { ProductCardScope, } from "../card/card-variant.js";
import { domProps } from "../core/dom-props.js";
/** 카드 줄 세우기 — 목록(ul)이라 「몇 개 가운데 몇 번째」가 읽힌다 */
export function CardGrid({ size = "md", cardVariant = "flush", photoRatio = "1:1", orientation = "vertical", children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "card-grid"), "data-size": size, className: "kui-grid-box", children: _jsx("ul", { className: "kui-card-grid", "data-size": size, "data-card": cardVariant, "data-photo-ratio": photoRatio, "data-orientation": orientation, children: _jsx(ProductCardScope, { variant: cardVariant, ratio: photoRatio, orientation: orientation, children: Children.toArray(children).map((c, i) => (_jsx("li", { "data-size": size, className: "kui-card-grid-item", children: c }, i))) }) }) }));
}
const KIND_COLLAPSE = {
    panel: 640,
    field: 560,
    section: 760,
};
/** 같은 폭 두세 칸 — 부모 폭이 문턱보다 좁으면 한 열 */
export function Columns({ count = 2, kind = "panel", gap, collapseBelow = KIND_COLLAPSE[kind], children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "columns"), "data-kind": kind, "data-count": count, className: "kui-grid-box", children: _jsx("div", { className: "kui-columns", "data-kind": kind, "data-count": count, "data-gap": gap, "data-collapse": collapseBelow, children: children }) }));
}
/** 본문과 옆칸 · 반반 · 왼쪽 필터 칸 — 칸마다 따로 세로로 쌓이고, 옆칸 안의 요약 판이 따라올 자리를 가진다 */
export function Split({ layout = "aside", asideWidth = 320, asideAt = "end", children, ...rest }) {
    const cells = Children.toArray(children);
    return (_jsx("div", { ...domProps(rest, "split"), "data-layout": layout, className: "kui-grid-box", children: _jsx("div", { className: "kui-split", "data-layout": layout, "data-aside": asideWidth, "data-aside-at": layout === "aside" ? asideAt : undefined, "data-single": cells.length < 2 ? "" : undefined, children: cells.map((c, i) => (_jsx("div", { className: "kui-split-cell", children: c }, i))) }) }));
}
/** 왼쪽 필터 칸(Split filter · ListPage filter)이 숨는 폭(그 칸 상자 760 아래)에서만 보이는 자리 — 필터 서랍 단추를 담는다.
 *  칸과 단추가 같은 잣대(Split filter 상자의 칸 질의 kui-filter) 하나로 바뀌어 둘이 함께 보이거나 함께 사라지지 않는다(결정 162 G23-1 · Primer PageLayout.Pane hidden) */
export function FilterToggle({ children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "filter-toggle"), className: "kui-filter-toggle", children: children }));
}
