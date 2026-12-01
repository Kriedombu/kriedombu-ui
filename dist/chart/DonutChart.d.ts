import { type DomProps } from "../core/dom-props.ts";
import { type ChartTone } from "./ChartFrame.tsx";
export type DonutDatum = {
    id: string;
    label: string;
    value: number;
    tone?: ChartTone;
};
export type DonutChartProps = DomProps & {
    data: readonly DonutDatum[];
    /** 범례의 읽는 이름 */
    legendLabel: string;
    /** 가운데 작은 글 — 기본 「전체」 */
    totalLabel?: string;
    format?: (v: number) => string;
    activeIndex?: number | null;
    onActiveChange?: (i: number | null) => void;
};
export declare function DonutChart({ data, legendLabel, totalLabel, format, activeIndex, onActiveChange, ...rest }: DonutChartProps): import("react").JSX.Element;
