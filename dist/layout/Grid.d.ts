import { type ReactNode } from "react";
import { type ProductCardVariant } from "../card/card-variant.tsx";
import { type DomProps } from "../core/dom-props.ts";
import type { PhotoRatio } from "../photo/AspectRatio.tsx";
import type { CollapseBelow, LayoutGap } from "./Container.tsx";
export type CardGridProps = DomProps & {
    /** sm 작게 · md 보통 · lg 크게 */
    size?: "sm" | "md" | "lg";
    /** 안의 50 ProductCard 꼴 — 격자 틈이 함께 정해진다(flush 열 16 · 줄 max(--card-p, 16) · inset 그 0.75 — W2 판정 4-3). 카드에는 꼴을 적지 않는다 */
    cardVariant?: ProductCardVariant;
    /** 안의 50 ProductCard 세로 그림 틀 비율(사진 · media 모두) — 격자 하나에 비율 하나(결정 161 G10 · Shopify Dawn 구역 image_ratio). 카드에는 비율을 적지 않는다(적으면 격자가 이김 · 개발 경고) */
    photoRatio?: PhotoRatio;
    /** 카드마다 항목 하나(li로 감싼다) */
    children: ReactNode;
};
/** 카드 줄 세우기 — 목록(ul)이라 「몇 개 가운데 몇 번째」가 읽힌다 */
export declare function CardGrid({ size, cardVariant, photoRatio, children, ...rest }: CardGridProps): import("react").JSX.Element;
export type ColumnsProps = DomProps & {
    count?: 2 | 3;
    /** panel 판 묶음(부모 640 · 16) · field 폼 칸(560 · --k) · section 설정 구역 카드(760 · --card-p) — 접힘 문턱과 사이의 기본 */
    kind?: "panel" | "field" | "section";
    /** 사이 — 없으면 kind의 값 */
    gap?: LayoutGap;
    /** 부모 폭이 이보다 좁으면 한 열 — 없으면 kind의 값(640 · 560 · 760) */
    collapseBelow?: CollapseBelow;
    children: ReactNode;
};
/** 같은 폭 두세 칸 — 부모 폭이 문턱보다 좁으면 한 열 */
export declare function Columns({ count, kind, gap, collapseBelow, children, ...rest }: ColumnsProps): import("react").JSX.Element;
export type SplitProps = DomProps & {
    /** aside 본문 + 옆칸(부모 800) · half 반반(부모 760) · filter 왼쪽 필터 칸 208 + 본문(부모 760 — 칸 오른쪽 1px separator 세로선 · 칸마다 위아래 --sec, 쪽 본문 자리를 대신함 · 760 아래는 왼쪽 칸을 숨김 — 필터는 서랍) */
    layout?: "aside" | "half" | "filter";
    /** 옆칸 폭 */
    asideWidth?: 256 | 320;
    /** 두 칸 — 둘째가 비면 한 열(filter는 첫째가 왼쪽 칸) */
    children: ReactNode;
};
/** 본문과 옆칸 · 반반 · 왼쪽 필터 칸 — 칸마다 따로 세로로 쌓이고, 옆칸 안의 요약 판이 따라올 자리를 가진다 */
export declare function Split({ layout, asideWidth, children, ...rest }: SplitProps): import("react").JSX.Element;
