import type { ReactNode } from "react";
import { type FilterChipsProps } from "../choice/FilterChips.tsx";
import { type DomProps } from "../core/dom-props.ts";
export type ListPanelProps = DomProps & {
    /** 툴바와 검색 필드의 이름(05 30-33) — 「주문 필터」 */
    searchLabel: string;
    /** 검색(19) · 필터 버튼(36)들 */
    toolbar?: ReactNode;
    /** 오른쪽 끝의 정렬(31 SortMenu) */
    sort?: ReactNode;
    /** 조건 행(37) — 결과 수는 아래 total · allTotal에서 */
    conditions?: Omit<FilterChipsProps, "total" | "allTotal" | "unit" | "isLoading">;
    total?: number;
    /** 서버가 주면 「결과 n건 / 전체 n건」 */
    allTotal?: number;
    /** 결과 수 뒤 단위 — 기본 「건」 */
    unit?: string;
    /** 불러오는 동안 결과 수는 앞 수를 지키고 다 온 뒤 한 번 읽음(05 30-35) */
    isLoading?: boolean;
    /** 표(39 variant="flush") */
    children: ReactNode;
    /** 페이지(41) */
    pagination?: ReactNode;
};
export declare function ListPanel({ searchLabel, toolbar, sort, conditions, total, allTotal, unit, isLoading, children, pagination, ...rest }: ListPanelProps): import("react").JSX.Element;
