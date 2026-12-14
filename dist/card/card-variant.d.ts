import { type ReactNode } from "react";
import type { PhotoRatio } from "../photo/AspectRatio.tsx";
/** flush 옅은 테두리 · 사진은 위 끝까지(안쪽 여백은 글 쪽만) · inset 옅은 테두리 · 안쪽 여백 둘레 · 사진도 안쪽 */
export type ProductCardVariant = "flush" | "inset";
/** vertical 그림 위 · 글 아래 · horizontal 그림 왼쪽 · 글 오른쪽(가로 카드) */
export type CardOrientation = "vertical" | "horizontal";
/** CardGrid가 셀을 감싼다 — 서버 컴포넌트에서도 그린다 */
export declare function ProductCardScope({ variant, ratio, orientation, children, }: {
    variant: ProductCardVariant | undefined;
    ratio: PhotoRatio | undefined;
    orientation?: CardOrientation;
    children: ReactNode;
}): import("react").JSX.Element;
/** 그리드가 준 variant — 그리드 밖이거나 그리드가 고르지 않았으면 null */
export declare const useGridCardVariant: () => ProductCardVariant | null;
/** 그리드가 준 세로 이미지 영역 비율 — 그리드 밖이면 null */
export declare const useGridPhotoRatio: () => PhotoRatio | null;
/** 카드 방향 — 그리드 안이면 그리드 것(그리드가 이김), 밖이면 카드가 적은 것 · 기본 vertical. 다르게 적었으면 개발 경고 글 */
export declare function useCardOrientation(part: string, own: CardOrientation | undefined): {
    orientation: CardOrientation;
    warning: string | null;
};
