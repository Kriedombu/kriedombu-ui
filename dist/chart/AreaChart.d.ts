import { type BarsProps } from "./Bars.tsx";
export type AreaDatum = {
    label: string;
    range?: string;
    value: number;
};
export type AreaChartProps = Omit<BarsProps, "data"> & {
    data: readonly AreaDatum[];
};
export declare function AreaChart({ data, name, format, axis, isInteger, activeIndex, onActiveChange, ...rest }: AreaChartProps): import("react").JSX.Element;
