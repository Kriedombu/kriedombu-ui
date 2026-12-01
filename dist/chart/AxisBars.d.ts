import { type DomProps } from "../core/dom-props.ts";
export type AxisBarDatum = {
    label: string;
    /** 0-1 */
    value: number;
    /** 양 끝 이름 */
    start: string;
    end: string;
};
export type AxisBarsProps = DomProps & {
    data: readonly AxisBarDatum[];
    /** 그래프 이름 */
    label: string;
    formatValue?: (v: number) => string;
};
export declare function AxisBars({ data, label, formatValue, ...rest }: AxisBarsProps): import("react").JSX.Element;
