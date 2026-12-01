import { type DomProps } from "../core/dom-props.ts";
import { type ChartTone } from "./ChartFrame.tsx";
export declare const CHART_H = 224;
export type BarDatum = {
    /** 축 글(짧게) */
    label: string;
    /** 툴팁 · 읽는 글(길게) — 없으면 label */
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
};
export declare function Bars({ data, name, format, axis, isInteger, activeIndex, onActiveChange, ...rest }: BarsProps): import("react").JSX.Element;
