import { type BarsProps } from "./Bars.tsx";
/** 점 — label · range는 Bars와 같음(날짜 축은 dateText(날, { style: "short", today }) · 툴팁은 dateText(날) — 결정 162 G19) */
export type AreaDatum = {
    label: string;
    range?: string;
    value: number;
};
export type AreaChartProps = Omit<BarsProps, "data"> & {
    data: readonly AreaDatum[];
};
export declare function AreaChart({ data, name, format, axis, isInteger, activeIndex, onActiveChange, ...rest }: AreaChartProps): import("react").JSX.Element;
