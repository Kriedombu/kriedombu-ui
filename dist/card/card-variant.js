"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 50 ProductCard variant · 그림 비율을 94 CardGrid가 안의 카드에 건네는 컨텍스트 — 그리드가 한 번 고르면 그리드 틈 · 카드 variant · 세로 이미지 영역 비율이 함께 정해진다.
// 화면은 그리드에서 고르기만 하고 틈 · 비율을 오버라이드하지 않는다. :has()는 쓰지 않는다(00-공통 8)
// 비율은 그리드 하나가 하나(Shopify Dawn 섹션 설정 image_ratio — 카드마다 같은 값 · 기초 5 「한 화면에서 하나」의 바탕)
// 카드 방향(세로 · 가로 줄 카드)도 그리드 하나가 하나 — 50 ProductCard · 49 LinkCard(card)가 따르고, 카드에 다르게 적으면 그리드가 이김 · 개발 경고
import { createContext, useContext } from "react";
const VariantContext = createContext(null);
const RatioContext = createContext(null);
const OrientationContext = createContext(null);
/** CardGrid가 칸을 감싼다 — 서버 컴포넌트에서도 그린다 */
export function ProductCardScope({ variant, ratio, orientation, children, }) {
    return (_jsx(VariantContext.Provider, { value: variant ?? null, children: _jsx(RatioContext.Provider, { value: ratio ?? null, children: _jsx(OrientationContext.Provider, { value: orientation ?? null, children: children }) }) }));
}
/** 그리드가 준 variant — 그리드 밖이거나 그리드가 고르지 않았으면 null */
export const useGridCardVariant = () => useContext(VariantContext);
/** 그리드가 준 세로 이미지 영역 비율 — 그리드 밖이면 null */
export const useGridPhotoRatio = () => useContext(RatioContext);
/** 카드 방향 — 그리드 안이면 그리드 것(그리드가 이김), 밖이면 카드가 적은 것 · 기본 vertical. 다르게 적었으면 개발 경고 글 */
export function useCardOrientation(part, own) {
    const grid = useContext(OrientationContext);
    return {
        orientation: grid ?? own ?? "vertical",
        warning: grid && own && own !== grid
            ? `${part}: 방향 「${own}」이 그리드 방향 「${grid}」과 다릅니다 — 그리드 안에서는 CardGrid orientation으로 고릅니다(그리드가 이김 · 한 그리드에 방향 하나)`
            : null,
    };
}
