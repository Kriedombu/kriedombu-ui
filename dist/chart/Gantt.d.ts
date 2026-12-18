import { type DomProps } from "../core/dom-props.ts";
import { type ChartTone } from "./ChartFrame.tsx";
/** 기계가 읽는 날(ISO 2026-12-01 — 앞 10자만 씀)과 보이는 글(「12.01」 — 앱이 만듦) — 46 Timeline의 `at`과 같은 모양 */
export type GanttDate = {
    dateTime: string;
    text: string;
};
export type GanttRow = {
    id: string;
    /** 작업 이름(행 헤더) — 짧게 */
    label: string;
    start: GanttDate;
    /** 끝 날 — 그날까지 포함 */
    end: GanttDate;
    /** 진행(0-100) — 막대 안 채움 + 「60%」. 없으면 막대를 다 채움 */
    progress?: number;
    /** 뜻이 있는 막대만(97과 같음) — 기본 강조색 */
    tone?: ChartTone;
};
export type GanttProps = DomProps & {
    /** 작업 — 20개 이하(AntV 간트 예제) */
    rows: readonly GanttRow[];
    /** 눈금 처음 날(ISO) — 없으면 가장 이른 시작을 눈금 단위의 처음(주는 월요일 · 달은 1일)으로 내림 */
    from?: string;
    /** 눈금 끝 날(ISO · 포함) — 없으면 가장 늦은 끝을 눈금 단위의 끝으로 올림 */
    to?: string;
};
export type GanttUnit = "day" | "week" | "month";
/** 기간 길이(날 수)로 눈금 단위 — 칸이 너무 많거나 적지 않게(일 31 · 주 26 · 그 위는 달) */
export declare function ganttUnit(days: number): GanttUnit;
export type GanttTick = {
    at: number;
    label: string;
};
/** 두 줄 눈금(큰 단위 위 · 작은 단위 아래 — 간트 도구의 두 단 시간 눈금). 위 줄은 기간 처음과 큰 단위가 바뀌는 곳에만 —
 *  일: 위 「2026.12」(달) · 아래 「1」 「2」 … / 주: 위 「2026」(해) · 아래 월요일 「12.07」 / 달: 위 「2026」(해) · 아래 「12월」 */
export declare function ganttTicks(from: number, to: number, unit: GanttUnit, month: (m: number) => string): {
    major: GanttTick[];
    minor: GanttTick[];
};
export declare function Gantt({ rows, from, to, ...rest }: GanttProps): import("react").JSX.Element;
