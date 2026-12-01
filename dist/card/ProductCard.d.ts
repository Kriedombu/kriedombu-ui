import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type ProductCardVariant } from "./card-variant.tsx";
import type { HeadingLevel } from "./Panel.tsx";
export type ProductPhoto = {
    src?: string | null;
    /** 1:1 · 4:5 — 한 화면에서 하나만 */
    ratio?: "1:1" | "4:5";
    fit?: "contain" | "cover";
    /** 첫 줄만 eager */
    loading?: "lazy" | "eager";
    /** 가장 큰 첫 그림만 */
    isPriority?: boolean;
    /** 앱의 분류 그림 */
    fallbackIcon?: ReactNode;
};
export type ProductCardProps = DomProps & {
    href: string;
    /** 상품 이름 = 링크의 읽는 이름 */
    name: string;
    headingLevel?: HeadingLevel;
    /** 장식 사진(alt="") */
    photo: ProductPhoto;
    code?: ReactNode;
    spec?: ReactNode;
    /** 재고 배지 · 신상품 · 반품 불가 — 값 구역(링크 밖), 링크의 설명으로 이어진다(05 40-5). 사진 위라 모두 티켓으로 그린다(글만 넘기면 무채 티켓) */
    badges?: ReactNode;
    /** 값 묶음(84 Price) 또는 손님 · 승인 전 안내 */
    price?: ReactNode;
    /** 값 아래(수량 칸 등) — 링크 밖 */
    action?: ReactNode;
    /** 꼴 — flush 사진 위 끝까지(기본) · inset 안쪽 여백 둘레. 94 CardGrid 안에서는 적지 않는다(격자 cardVariant를 따름) */
    variant?: ProductCardVariant;
};
export declare function ProductCard({ href, name, headingLevel, photo, code, spec, badges, price, action, variant, ...rest }: ProductCardProps): import("react").JSX.Element;
