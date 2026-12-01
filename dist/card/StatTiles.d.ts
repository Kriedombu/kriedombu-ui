import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type StatusTone } from "../status/StatusBadge.tsx";
export type StatTile = {
    id: string;
    label: string;
    /** null이면 「—」 */
    value: number | null;
    /** 기본 「건」 */
    unit?: string;
    hint?: ReactNode;
    href?: string;
    /** 이름 배지의 뜻(69) */
    tone?: StatusTone;
};
export type StatTilesProps = DomProps & {
    /** 목록 이름(「상태별 건수」) */
    label: string;
    tiles: readonly StatTile[];
    /** 있으면 칸마다 「전체의 n%」(반올림) — 0이면 적지 않음 · 넘으면 넘는 값 그대로(05 40-10) */
    total?: number;
    formatValue?: (n: number) => string;
};
export declare function StatTiles({ label, tiles, total, formatValue, ...rest }: StatTilesProps): import("react").JSX.Element | null;
