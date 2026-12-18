import { type DomProps } from "../core/dom-props.ts";
import { type ChartTone } from "./ChartFrame.tsx";
export declare const CHART_H = 224;
export type BarDatum = {
    /** 축 글(짧게) — 날짜 축은 dateText(날, { style: "short", today }) 「10.12」(직접 만들지 않음) */
    label: string;
    /** 툴팁 · 읽는 글(길게) — 없으면 label. 주 · 기간은 dateRangeText(처음, 끝, { style: "short", today }) 「11.16 - 11.22」 · 하루는 dateText(날) */
    range?: string;
    value: number;
    tone?: ChartTone;
};
export type BarsProps = DomProps & {
    data: readonly BarDatum[];
    /** 툴팁의 값 이름 */
    name: string;
    format?: (v: number) => string;
    axis?: (v: number) => string;
    /** 정수 눈금만 */
    isInteger?: boolean;
    activeIndex?: number | null;
    onActiveChange?: (i: number | null) => void;
    /** 그림 영역 높이(px) — 기본 224. 너비는 부모. 단계 없이 수 하나(대시보드 한 칸에 맞출 때) */
    height?: number;
};
export declare function Bars({ data, name, format, axis, isInteger, activeIndex, onActiveChange, height, ...rest }: BarsProps): import("react").JSX.Element;
