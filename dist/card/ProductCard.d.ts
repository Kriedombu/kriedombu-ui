import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PhotoRatio } from "../photo/AspectRatio.tsx";
import { type ProductCardVariant } from "./card-variant.tsx";
import type { HeadingLevel } from "./Panel.tsx";
export type ProductPhoto = {
    src?: string | null;
    /** @deprecated 카드 ratio로(94 CardGrid 안에서는 격자 photoRatio — 결정 161 G10). 같은 자리에 쓴다. v0.6에서 걷는다 */
    ratio?: "1:1" | "4:5";
    fit?: "contain" | "cover";
    /** 첫 줄만 eager */
    loading?: "lazy" | "eager";
    /** 가장 큰 첫 그림만 */
    isPriority?: boolean;
    /** 앱의 분류 그림 */
    fallbackIcon?: ReactNode;
};
/** 그림 — 상품 사진(photo)이나 아무 그림 자리(media) 가운데 하나 */
export type ProductCardMedia = {
    /** 장식 사진(alt="") */
    photo: ProductPhoto;
    media?: never;
} | {
    /** 그림 자리(89 시드 색 표지 · 아무 그림) — 장식이면 그 안에서 alt="" */
    media: ReactNode;
    photo?: never;
};
export type ProductCardProps = DomProps & ProductCardMedia & {
    href: string;
    /** 상품 이름 = 링크의 읽는 이름 */
    name: string;
    headingLevel?: HeadingLevel;
    /** 이름 위 짧은 글(분류 · 상태 칩) — 링크 구역 */
    eyebrow?: ReactNode;
    /** 규격 아래 설명 — 두 줄까지 · 링크 구역 */
    description?: ReactNode;
    code?: ReactNode;
    spec?: ReactNode;
    /** 재고 배지 · 신상품 · 반품 불가 — 값 구역(링크 밖), 링크의 설명으로 이어진다(05 40-5). 모두 티켓으로 그린다(글만 넘기면 무채 티켓).
     *  세로 꼴 photo는 사진 안 오른쪽 위, media · 가로 꼴은 값 다음 줄(그림 위 글을 가리지 않게 — D10 ①) */
    badges?: ReactNode;
    /** 값 묶음(84 Price) 또는 손님 · 승인 전 안내 */
    price?: ReactNode;
    /** 값 아래(수량 칸 등) — 링크 밖 */
    action?: ReactNode;
    /** 꼴 — flush 사진 위 끝까지(기본) · inset 안쪽 여백 둘레. 94 CardGrid 안에서는 적지 않는다(격자 cardVariant를 따름) */
    variant?: ProductCardVariant;
    /** 그림 틀 비율(사진 · media 모두 · 기본 1:1) — 격자 밖 카드만 적는다. 94 CardGrid 안에서는 격자 photoRatio가 정한다(다르게 적으면 격자가 이김 · 개발 경고).
     *  가로 꼴은 사진 갈래만 이 비율(media는 안 그림 비율 그대로) */
    ratio?: PhotoRatio;
    /** vertical 그림 위 · 글 아래(기본) · horizontal 그림 왼쪽 · 글 오른쪽(줄 목록) — 격자 밖 카드만 적는다. 94 CardGrid 안에서는 격자 orientation이 정한다(다르게 적으면 격자가 이김 · 개발 경고 — 결정 162 G21) */
    orientation?: "vertical" | "horizontal";
};
export declare function ProductCard({ href, name, headingLevel, photo, media, eyebrow, description, code, spec, badges, price, action, variant, ratio, orientation: ownOrientation, ...rest }: ProductCardProps): import("react").JSX.Element;
