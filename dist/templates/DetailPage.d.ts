import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeader, PageHeadSlots, PageWidth } from "./types.ts";
/** 사이드 영역 맨 위 헤더(headerAt "aside") — 밴드 · 상위 링크는 헤더가 위일 때만 */
export type DetailAsideHeader = Omit<PageHeader, "band" | "parentLink" | "back">;
export type DetailPageProps = DomProps & {
    /** 페이지 너비 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 사이드 영역(요약 · 활동 · 구매 영역) — 없으면 한 열 */
    aside?: ReactNode;
    /** 사이드 영역 너비 — 320(기본) · 256 · half(반반 · 사이드 영역 최대 448) */
    asideWidth?: 256 | 320 | "half";
    /** 내릴 때 사이드 영역이 통째로 sticky — 두 열일 때만(320 · 256 부모 800 · half 부모 760) 헤더 아래 --sec에 붙고, 사이드 영역이 (화면 − 헤더 − 틈)보다 길면 sticky가 아님 */
    asideSticky?: boolean;
    /** 내릴 때 본문 영역(사진 영역)이 통째로 sticky — 사이드 영역이 있는 두 열일 때만 · asideSticky와 같은 위 틈(헤더 + --sec) · 본문 영역이 (화면 − 헤더 − 틈)보다 길면 sticky가 아님 */
    mainSticky?: boolean;
    /** 본문(패널 · 사진 슬라이드) */
    children: ReactNode;
} & ((PageHeadSlots & {
    /** 헤더 위치 — top(기본) 두 열 위 전체 너비 · aside 사이드 영역 맨 위 */
    headerAt?: "top";
}) | (Pick<PageHeadSlots, "notice" | "loading"> & {
    /** 사이드 영역 맨 위 헤더(PageHead — 제목 h1 · 설명 · 번호 · 상태). 사이드 영역 안이라 한 열이면 본문 다음(사진 → 제목 → 구매 영역) */
    headerAt: "aside";
    header: DetailAsideHeader;
    aside: ReactNode;
    /** 사이드 영역 헤더면 헤더 액션을 받지 않음 — 구매 버튼은 사이드 영역 내용 */
    primaryAction?: never;
    secondaryActions?: never;
}));
/** 상세 템플릿 — 헤더 · 얼럿 아래 본문과 사이드 영역(헤더는 사이드 영역 맨 위에도 — headerAt). sticky는 영역째 — asideSticky · mainSticky */
export declare function DetailPage({ width, header, headerAt, primaryAction, secondaryActions, notice, loading, aside, asideWidth, asideSticky, mainSticky, children, ...rest }: DetailPageProps): import("react").JSX.Element;
