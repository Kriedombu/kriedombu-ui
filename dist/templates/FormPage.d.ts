import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeadSlots, PageWidth } from "./types.ts";
export type FormPageProps = DomProps & PageHeadSlots & {
    /** 페이지 폭 — page 1200(기본) · wide 880 · full */
    width?: PageWidth;
    /** 옆칸(요약 판 · 판매 정보) — two는 오른쪽 320, one은 본문 다음 */
    aside?: ReactNode;
    /** 본문(입력 판들) */
    children: ReactNode;
} & ({
    /** two 본문 + 옆칸(기본) · one 한 열 560 */
    layout?: "two";
    align?: never;
    /** 내릴 때 옆칸(요약 판)이 자리째 따라옴 — 부모 800부터 머리글 아래 --sec에 붙고, 옆칸이 (화면 − 머리글 − 틈)보다 길면 따라오지 않음(결정 161 G7) */
    asideSticky?: boolean;
} | {
    layout: "one";
    /** 한 열의 자리 — start(기본) · center */
    align?: "start" | "center";
    asideSticky?: never;
});
/** 폼 틀 — 행동 자리는 두 열이면 머리 오른쪽, 한 열이면 맨 아래 */
export declare function FormPage({ width, layout, align, header, primaryAction, secondaryActions, notice, loading, aside, asideSticky, children, ...rest }: FormPageProps): import("react").JSX.Element;
