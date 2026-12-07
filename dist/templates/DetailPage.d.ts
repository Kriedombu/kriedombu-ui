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
    /** 내릴 때 옆칸이 자리째 따라옴 — 두 열일 때만(320 · 256 부모 800 · half 부모 760) 머리글 아래 --sec에 붙고, 옆칸이 (화면 − 머리글 − 틈)보다 길면 따라오지 않음(결정 161 G7) */
    asideSticky?: boolean;
    /** 본문(판 · 사진 넘김) */
    children: ReactNode;
};
/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸. 따라옴(sticky)은 옆칸 자리째 — asideSticky */
export declare function DetailPage({ width, header, primaryAction, secondaryActions, notice, loading, aside, asideWidth, asideSticky, children, ...rest }: DetailPageProps): import("react").JSX.Element;
