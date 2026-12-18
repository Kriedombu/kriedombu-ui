import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TotalsItem = {
    label: ReactNode;
    value: ReactNode;
    key?: string;
};
export type TotalsListProps = DomProps & {
    items: readonly TotalsItem[];
    /** 합계 행 — null이고 행도 없으면 empty */
    total: TotalsItem | null;
    /** 합계 아래 보조 행(지난 합계) */
    note?: ReactNode;
    /** 행도 합계도 없을 때 대신 — 기본 「표시할 항목이 없습니다」 빈 상태(line) */
    empty?: ReactNode;
};
export declare function TotalsList({ items, total, note, empty, ...rest }: TotalsListProps): import("react").JSX.Element;
