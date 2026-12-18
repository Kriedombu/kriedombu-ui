import { type BarsProps } from "./Bars.tsx";
/** 점 — label · range는 Bars와 같음(날짜 축은 dateText(날, { style: "short", today }) · 툴팁은 dateText(날)) */
export type AreaDatum = {
    label: string;
    range?: string;
    value: number;
};
export type AreaChartProps = Omit<BarsProps, "data"> & {
    data: readonly AreaDatum[];
    /** 비교 시리즈(지난 기간 등) — 같은 순번끼리 짝(data보다 길면 넘치는 점은 그리지 않음). 칠 없는 점선 · muted로 지금 선 아래에.
     *  있으면 선 모양 범례 · 툴팁 두 줄 · 숨은 표 「기간 · 값 · 비교 기간 · 비교 값」 */
    compare?: {
        name: string;
        data: readonly AreaDatum[];
    };
};
export declare function AreaChart({ data, name, format, axis, isInteger, activeIndex, onActiveChange, height, compare, ...rest }: AreaChartProps): import("react").JSX.Element;
