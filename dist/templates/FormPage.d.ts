import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeadSlots, PageWidth } from "./types.ts";
export type FormPageProps = DomProps & PageHeadSlots & {
    /** 페이지 너비 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 사이드 영역(요약 패널 · 판매 정보) — two는 오른쪽 320, one은 본문 다음 */
    aside?: ReactNode;
    /** 본문(입력 패널들) */
    children: ReactNode;
} & ({
    /** two 본문 + 사이드 영역(기본) · one 한 열 560 */
    layout?: "two";
    align?: never;
    /** 내릴 때 사이드 영역(요약 패널)이 통째로 sticky — 부모 800부터 헤더 아래 --sec에 붙고, 사이드 영역이 (화면 − 헤더 − 틈)보다 길면 sticky가 아님 */
    asideSticky?: boolean;
} | {
    layout: "one";
    /** 한 열의 위치 — start(기본) · center */
    align?: "start" | "center";
    asideSticky?: never;
});
/** 폼 템플릿 — 액션 위치는 두 열이면 헤더 오른쪽, 한 열이면 맨 아래 */
export declare function FormPage({ width, layout, align, header, primaryAction, secondaryActions, notice, loading, aside, asideSticky, children, ...rest }: FormPageProps): import("react").JSX.Element;
