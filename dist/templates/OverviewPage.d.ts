import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeadSlots, PageHero, PageWidth } from "./types.ts";
export type OverviewPageProps = DomProps & {
    /** 페이지 폭 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 본문(판 · 숫자 타일 · 차트 판 — 위에서 아래로 --sec) */
    children: ReactNode;
} & ((PageHeadSlots & {
    hero?: never;
}) | (Pick<PageHeadSlots, "notice" | "loading"> & {
    /** 첫 화면 띠 — 머리(header) 대신 틀 맨 위 화면 폭 띠(제목 h1 · 설명 · 행동 둘 · 끝까지 닿는 그림 — 결정 161 G4). header · 머리 행동과 함께 받지 않음 */
    hero: PageHero;
    header?: never;
    primaryAction?: never;
    secondaryActions?: never;
}));
/** 개요 틀 — 머리(또는 첫 화면 띠) · 알림 · 본문을 위에서 아래로 */
export declare function OverviewPage({ width, header, hero, primaryAction, secondaryActions, notice, loading, children, ...rest }: OverviewPageProps): import("react").JSX.Element;
