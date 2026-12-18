import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
/** 뜻이 있는 막대 · 조각만 — 기본은 강조색(막대 차트 초록) */
export type ChartTone = "accent" | "warning" | "success" | "danger";
export declare const TONE_FILL: Record<ChartTone, string>;
type FrameValue = {
    title: string;
    summaryId: string;
    empty?: ReactNode;
};
/** 그림이 템플릿 안에 있는지 — 요약 없는 차트는 만들 수 없다(05 40-32) */
export declare function useChartFrame(where: string): FrameValue;
export type ChartFrameProps = DomProps & {
    /** 그림 이름(svg title)이기도 하다 */
    title: string;
    headingLevel?: 2 | 3 | 4 | 5;
    /** 글 요약 — 필수(그림의 설명) */
    summary: ReactNode;
    /** 데이터가 없을 때 이미지 영역에(앱 — 빈 화면 67) */
    empty?: ReactNode;
    children: ReactNode;
};
export declare function ChartFrame({ title, headingLevel, summary, empty, children, ...rest }: ChartFrameProps): import("react").JSX.Element;
/** 그림 속 값을 숨긴 표로 — role=img 안(막대 · 점 · 축 글)은 스크린 리더가 읽지 않아 요약 한 줄 말고 값에 닿지 않았다.
 *  보이는 그림은 그대로 · 스크린 리더는 표 탐색으로 값마다(W3C WAI Complex Images 「자료 표」) */
export declare function ChartData({ rows, head, }: {
    rows: readonly {
        label: string;
        value: string;
        more?: readonly string[];
    }[];
    /** 열 헤더 — 열이 둘을 넘을 때(비교 시리즈) 무엇의 값인지 읽힌다 */
    head?: readonly string[];
}): import("react").JSX.Element;
export type LegendRow = {
    label: string;
    /** 값 — 없으면 이름만(시리즈 범례) */
    value?: number | string;
    /** 비율(%) */
    share?: number;
    tone?: ChartTone;
    /** 정한 색(도넛의 tone 없는 조각) — 안에서만 */
    color?: string;
    /** 색 점 대신 선 모양(시리즈 범례 — 실선 · 점선). 색만으로 시리즈를 가르지 않는다(WCAG 1.4.1) */
    line?: "solid" | "dotted";
};
export type LegendProps = DomProps & {
    rows: readonly LegendRow[];
    /** 목록 이름(화면 읽기) */
    label: string;
    activeIndex?: number | null;
    onActiveChange?: (i: number | null) => void;
};
/** 범례 — 색 점(장식) + 이름 + 값 + 비율. 올리면 같은 데이터 포인트를 고른다 */
export declare function Legend({ rows, label, activeIndex, onActiveChange, ...rest }: LegendProps): import("react").JSX.Element;
/** 점선 간격 — 지름 2 점 사이 4(Polaris Viz 비교 시리즈 꼴) */
export declare const DOTTED = "0.1 4";
export type TipRow = {
    color: string;
    label: string;
    value: string;
    /** 색 점 대신 선 모양 */
    line?: "solid" | "dotted";
};
/** 툴팁 — 그림 밖 div(읽지 않음). 기준점 위에 띄우고 패널 밖으로 나가지 않게 붙든다 */
export declare function ChartTip({ x, y, width, title, rows, }: {
    x: number;
    y: number;
    width: number;
    title: string;
    rows: TipRow[];
}): import("react").JSX.Element;
export {};
