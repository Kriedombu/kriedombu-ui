import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeadSlots, PageWidth } from "./types.ts";
export type DetailPageProps = DomProps & PageHeadSlots & {
    /** 페이지 폭 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 옆칸(요약 · 활동 · 구매 칸) — 없으면 한 열 */
    aside?: ReactNode;
    /** 옆칸 폭 — 320(기본) · 256 · half(반반 · 옆칸 최대 448) */
    asideWidth?: 256 | 320 | "half";
    /** 본문(판 · 사진 넘김) */
    children: ReactNode;
};
/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸. 칸은 줄 높이까지 늘어나 안의 판이 따라올(sticky) 자리를 가진다 */
export declare function DetailPage({ width, header, primaryAction, secondaryActions, notice, loading, aside, asideWidth, children, ...rest }: DetailPageProps): import("react").JSX.Element;
