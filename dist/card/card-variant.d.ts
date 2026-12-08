import { type ReactNode } from "react";
import type { PhotoRatio } from "../photo/AspectRatio.tsx";
/** flush 옅은 테두리 · 사진은 위 끝까지(안쪽 여백은 글 쪽만) · inset 옅은 테두리 · 안쪽 여백 둘레 · 사진도 안쪽 */
export type ProductCardVariant = "flush" | "inset";
/** vertical 그림 위 · 글 아래 · horizontal 그림 왼쪽 · 글 오른쪽(줄 카드) */
export type CardOrientation = "vertical" | "horizontal";
/** CardGrid가 칸을 감싼다 — 서버 컴포넌트에서도 그린다 */
export declare function ProductCardScope({ variant, ratio, orientation, children, }: {
    variant: ProductCardVariant | undefined;
    ratio: PhotoRatio | undefined;
    orientation?: CardOrientation;
    children: ReactNode;
}): import("react").JSX.Element;
/** 격자가 준 꼴 — 격자 밖이거나 격자가 고르지 않았으면 null */
export declare const useGridCardVariant: () => ProductCardVariant | null;
/** 격자가 준 세로 그림 틀 비율 — 격자 밖이면 null */
export declare const useGridPhotoRatio: () => PhotoRatio | null;
/** 카드 방향 — 격자 안이면 격자 것(격자가 이김), 밖이면 카드가 적은 것 · 기본 vertical. 다르게 적었으면 개발 경고 글 */
export declare function useCardOrientation(part: string, own: CardOrientation | undefined): {
    orientation: CardOrientation;
    warning: string | null;
};
