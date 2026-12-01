import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TotalsItem = {
    label: ReactNode;
    value: ReactNode;
    key?: string;
};
export type TotalsListProps = DomProps & {
    items: readonly TotalsItem[];
    /** 합계 줄 — null이고 줄도 없으면 empty */
    total: TotalsItem | null;
    /** 합계 아래 보조 줄(지난 합계) */
    note?: ReactNode;
    empty?: ReactNode;
};
export declare function TotalsList({ items, total, note, empty, ...rest }: TotalsListProps): import("react").JSX.Element;
