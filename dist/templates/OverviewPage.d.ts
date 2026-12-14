import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeadSlots, PageHero, PageWidth } from "./types.ts";
export type OverviewPageProps = DomProps & {
    /** 페이지 너비 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 본문(패널 · 숫자 타일 · 차트 패널 — 위에서 아래로 --sec) */
    children: ReactNode;
} & ((PageHeadSlots & {
    hero?: never;
}) | (Pick<PageHeadSlots, "notice" | "loading"> & {
    /** 첫 화면 밴드 — 헤더(header) 대신 템플릿 맨 위 화면 너비 밴드(제목 h1 · 설명 · 액션 둘 · 끝까지 닿는 그림). header · 헤더 액션과 함께 받지 않음 */
    hero: PageHero;
    header?: never;
    primaryAction?: never;
    secondaryActions?: never;
}));
/** 개요 템플릿 — 헤더(또는 첫 화면 밴드) · 얼럿 · 본문을 위에서 아래로 */
export declare function OverviewPage({ width, header, hero, primaryAction, secondaryActions, notice, loading, children, ...rest }: OverviewPageProps): import("react").JSX.Element;
