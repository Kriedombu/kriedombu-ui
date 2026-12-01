import { type ReactNode } from "react";
/** flush 옅은 테두리 · 사진은 위 끝까지(안쪽 여백은 글 쪽만) · inset 옅은 테두리 · 안쪽 여백 둘레 · 사진도 안쪽 */
export type ProductCardVariant = "flush" | "inset";
/** CardGrid가 칸을 감싼다 — 서버 컴포넌트에서도 그린다 */
export declare function ProductCardVariantScope({ value, children, }: {
    value: ProductCardVariant | undefined;
    children: ReactNode;
}): import("react").JSX.Element;
/** 격자가 준 꼴 — 격자 밖이거나 격자가 고르지 않았으면 null */
export declare const useGridCardVariant: () => ProductCardVariant | null;
