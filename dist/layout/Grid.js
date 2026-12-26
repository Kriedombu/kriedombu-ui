import { jsx as _jsx } from "react/jsx-runtime";
// 94 CardGrid · Columns · Split — 카드 그리드 · 같은 너비 두세 열 · 본문과 사이드 영역 · 왼쪽 필터 영역(명세 40의 94 · 묶음 공통 다 · 05 40-1 · 40-26 · 40-27)
// 열 수를 적지 않는다 — 화면이 작게 · 보통 · 크게를 고르고 끝까지 채운다. 보는 너비는 화면이 아니라 루트(부모) 너비
// 그리드가 안 카드의 variant(cardVariant) · 세로 이미지 영역 비율(photoRatio)을 정하고 카드는 따른다(ul의 data-card · data-photo-ratio)
// 서버 컴포넌트에서도 그린다
import { Children } from "react";
import { ProductCardScope, } from "../card/card-variant.js";
import { domProps } from "../core/dom-props.js";
/** 카드 줄 세우기 — 목록(ul)이라 「몇 개 가운데 몇 번째」가 읽힌다 */
export function CardGrid({ size = "md", cardVariant = "flush", photoRatio = "1:1", orientation = "vertical", children, "aria-label": label, "aria-labelledby": labelledBy, ...rest }) {
    // 이름(aria-label · aria-labelledby)은 목록(ul)에 — 바깥 div는 역할이 없어 이름을 받을 수 없다(ARIA 1.2 「이름 금지」 · axe aria-prohibited-attr)
    return (_jsx("div", { ...domProps(rest, "card-grid"), "data-size": size, className: "kui-grid-box", children: _jsx("ul", { "aria-label": label, "aria-labelledby": labelledBy, className: "kui-card-grid", "data-size": size, "data-card": cardVariant, "data-photo-ratio": photoRatio, "data-orientation": orientation, children: _jsx(ProductCardScope, { variant: cardVariant, ratio: photoRatio, orientation: orientation, children: Children.toArray(children).map((c, i) => (_jsx("li", { "data-size": size, className: "kui-card-grid-item", children: c }, i))) }) }) }));
}
const KIND_COLLAPSE = {
    panel: 640,
    field: 560,
    section: 760,
};
/** 같은 너비 두세 열 — 부모 너비가 임계값보다 좁으면 한 열 */
export function Columns({ count = 2, kind = "panel", gap, collapseBelow = KIND_COLLAPSE[kind], align = "start", children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "columns"), "data-kind": kind, "data-count": count, className: "kui-grid-box", children: _jsx("div", { className: "kui-columns", "data-kind": kind, "data-count": count, "data-gap": gap, "data-collapse": collapseBelow, "data-align": align === "stretch" ? align : undefined, children: children }) }));
}
/** 본문과 사이드 영역 · 반반 · 왼쪽 필터 영역 — 영역마다 따로 세로로 쌓이고, 사이드 영역 안의 요약 패널이 sticky로 붙을 공간을 가진다 */
export function Split({ layout = "aside", asideWidth = 320, asideAt = "end", children, ...rest }) {
    const cells = Children.toArray(children);
    return (_jsx("div", { ...domProps(rest, "split"), "data-layout": layout, className: "kui-grid-box", children: _jsx("div", { className: "kui-split", "data-layout": layout, "data-aside": asideWidth, "data-aside-at": layout === "aside" ? asideAt : undefined, "data-single": cells.length < 2 ? "" : undefined, children: cells.map((c, i) => (_jsx("div", { className: "kui-split-cell", children: c }, i))) }) }));
}
/** 왼쪽 필터 영역(Split filter · ListPage filter)이 숨는 너비(그 영역 상자 760 아래)에서만 보이는 영역 — 필터 드로어 버튼을 담는다.
 *  영역과 버튼이 같은 기준(Split filter 상자의 컨테이너 쿼리 kui-filter) 하나로 바뀌어 둘이 함께 보이거나 함께 사라지지 않는다(Primer PageLayout.Pane hidden) */
export function FilterToggle({ children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "filter-toggle"), className: "kui-filter-toggle", children: children }));
}
