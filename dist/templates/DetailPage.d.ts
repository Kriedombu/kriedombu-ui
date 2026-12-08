import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeader, PageHeadSlots, PageWidth } from "./types.ts";
/** 옆칸 맨 위 머리(headerAt "aside" — 결정 162 G16) — 띠 · 상위 링크는 머리가 위일 때만 */
export type DetailAsideHeader = Omit<PageHeader, "band" | "parentLink" | "back">;
export type DetailPageProps = DomProps & {
    /** 페이지 폭 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 옆칸(요약 · 활동 · 구매 칸) — 없으면 한 열 */
    aside?: ReactNode;
    /** 옆칸 폭 — 320(기본) · 256 · half(반반 · 옆칸 최대 448) */
    asideWidth?: 256 | 320 | "half";
    /** 내릴 때 옆칸이 자리째 따라옴 — 두 열일 때만(320 · 256 부모 800 · half 부모 760) 머리글 아래 --sec에 붙고, 옆칸이 (화면 − 머리글 − 틈)보다 길면 따라오지 않음(결정 161 G7) */
    asideSticky?: boolean;
    /** 내릴 때 본문 칸(사진 칸)이 자리째 따라옴 — 옆칸이 있는 두 열일 때만 · asideSticky와 같은 위 틈(머리글 + --sec) · 본문 칸이 (화면 − 머리글 − 틈)보다 길면 따라오지 않음(결정 162 G17) */
    mainSticky?: boolean;
    /** 본문(판 · 사진 넘김) */
    children: ReactNode;
} & ((PageHeadSlots & {
    /** 머리 자리 — top(기본) 두 칸 위 전체 폭 · aside 옆칸 맨 위(결정 162 G16) */
    headerAt?: "top";
}) | (Pick<PageHeadSlots, "notice" | "loading"> & {
    /** 옆칸 맨 위 머리(PageHead — 제목 h1 · 설명 · 번호 · 상태). 옆칸 안이라 한 열이면 본문 다음(사진 → 제목 → 구매 칸 — G16-2) */
    headerAt: "aside";
    header: DetailAsideHeader;
    aside: ReactNode;
    /** 옆칸 머리면 머리 행동을 받지 않음 — 구매 단추는 옆칸 내용(G16-3) */
    primaryAction?: never;
    secondaryActions?: never;
}));
/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸(머리는 옆칸 맨 위에도 — headerAt). 따라옴(sticky)은 칸 자리째 — asideSticky · mainSticky */
export declare function DetailPage({ width, header, headerAt, primaryAction, secondaryActions, notice, loading, aside, asideWidth, asideSticky, mainSticky, children, ...rest }: DetailPageProps): import("react").JSX.Element;
