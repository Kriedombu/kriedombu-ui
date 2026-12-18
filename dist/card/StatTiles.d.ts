import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type StatusTone } from "../status/StatusBadge.tsx";
type StatTileBase = {
    id: string;
    label: string;
    /** 값 아래 보조 글 — 글 값의 꼬리 글(「기한 없음」)도 여기 */
    hint?: ReactNode;
    href?: string;
    /** 이름 배지의 뜻(69) */
    tone?: StatusTone;
};
/** 타일 하나 — 값은 숫자 또는 짧은 글(Ant Design Statistic `value: string | number`) */
export type StatTile = StatTileBase & ({
    /** 숫자 값 — null이면 「—」 · formatValue · 단위 · 「전체의 n%」가 붙음 */
    value: number | null;
    /** 기본 「건」 */
    unit?: string;
} | {
    /** 글 값(등급 · 상태 — 낱말 하나 둘) — 숫자와 같은 크기 · 길면 줄바꿈(자르지 않음) · 빈 글이면 「—」 */
    value: string;
    /** 글 값에는 단위가 없음 — 꼬리 글은 hint */
    unit?: never;
});
export type StatTilesProps = DomProps & {
    /** 목록 이름(「상태별 건수」) */
    label: string;
    tiles: readonly StatTile[];
    /** 있으면 숫자 타일마다 「전체의 n%」(반올림) — 0이면 적지 않음 · 넘으면 넘는 값 그대로(05 40-10) · 글 값 타일에는 없음 */
    total?: number;
    /** 숫자 값의 글 — 글 값에는 걸지 않음 */
    formatValue?: (n: number) => string;
    /**
     * 불러오는 중 — 같은 셀 모양에서 값만 스켈레톤(이름은 보임 · 자리가 밀리지 않음). 바깥은 aria-busy + 읽는 글 하나.
     * tiles가 아직 비었으면 skeletonTiles 칸을 이름까지 스켈레톤으로
     */
    isLoading?: boolean;
    /** 불러오는 중이고 tiles가 비었을 때 그릴 칸 수 — 기본 4 */
    skeletonTiles?: number;
};
export declare function StatTiles({ label, tiles, total, formatValue, isLoading, skeletonTiles, ...rest }: StatTilesProps): import("react").JSX.Element | null;
export {};
