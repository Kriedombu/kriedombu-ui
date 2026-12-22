import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { TableSort, ViewColumn, ViewRow } from "./table-types.ts";
type SortHrefs = Record<string, {
    next: string;
    ascending: string;
    descending: string;
}>;
export type DataTableViewProps = DomProps & {
    label: string;
    columns: ViewColumn[];
    rows: ViewRow[];
    hasMenu: boolean;
    canSort: boolean;
    sort?: TableSort;
    defaultSort?: TableSort;
    onSortChange?: (sort: TableSort) => void;
    sortHrefs?: SortHrefs;
    empty?: ReactNode;
    isLoading?: boolean;
    loadingLabel?: string;
    skeletonRows?: number;
    narrow?: "list" | "scroll";
    listBelow?: 400 | 640 | 800;
    minWidth?: number;
    currentId?: string;
    selectionMode: "none" | "multiple";
    selectedKeys?: readonly string[];
    defaultSelectedKeys?: readonly string[];
    onSelectionChange?: (keys: string[]) => void;
    variant?: "card" | "flush";
    virtualize?: boolean | {
        overscan?: number;
    };
};
export declare function DataTableView({ label, columns, rows, hasMenu, canSort, sort, defaultSort, onSortChange, sortHrefs, empty, isLoading, loadingLabel, skeletonRows, narrow, listBelow, minWidth, currentId, selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, variant, virtualize, ...rest }: DataTableViewProps): import("react").JSX.Element;
export {};
