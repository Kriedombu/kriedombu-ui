import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeadSlots, PageWidth } from "./types.ts";
export type OverviewPageProps = DomProps & PageHeadSlots & {
    /** 페이지 폭 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 본문(판 · 숫자 타일 · 차트 판 — 위에서 아래로 --sec) */
    children: ReactNode;
};
/** 개요 틀 — 머리 · 알림 · 본문을 위에서 아래로 */
export declare function OverviewPage({ width, header, primaryAction, secondaryActions, notice, loading, children, ...rest }: OverviewPageProps): import("react").JSX.Element;
