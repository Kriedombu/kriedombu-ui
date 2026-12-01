import { type DomProps } from "../core/dom-props.ts";
export type RadarDatum = {
    label: string;
    value: number;
};
export type RadarChartProps = DomProps & {
    /** 값 0-1 · 여섯 축 */
    data: readonly RadarDatum[];
    /** 그래프 이름 */
    label: string;
    /** 읽는 값 — 기본은 100을 곱한 정수 */
    formatValue?: (v: number) => string;
};
/** 이름을 WRAP em 줄로 — 낱말 사이에서 먼저, 안 되면 글자에서 */
export declare function wrapLabel(text: string): string[];
export declare function RadarChart({ data, label, formatValue, ...rest }: RadarChartProps): import("react").JSX.Element | null;
