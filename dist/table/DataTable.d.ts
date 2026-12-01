import type { ReactNode } from "react";
import type { DomProps } from "../core/dom-props.ts";
import { type Column, type TableSort } from "./table-types.ts";
export type DataTableProps<T extends {
    id: string;
}> = DomProps & {
    /** 표와 줄 목록의 접근 이름 */
    label: string;
    columns: Column<T>[];
    rows: readonly T[];
    /** 지금 정렬 — sort · defaultSort · onSortChange · sortHref가 다 없으면 정렬 머리를 그리지 않는다. 정렬은 앱(서버)이 한다 */
    sort?: TableSort;
    defaultSort?: TableSort;
    onSortChange?: (sort: TableSort) => void;
    /** 정렬을 링크로 — 자바스크립트 없이도 된다(05 30-7). 이동은 replace(05 70-7) */
    sortHref?: (sort: TableSort) => string;
    /** 끝 열에 40 RowMenu */
    rowMenu?: (row: T) => ReactNode;
    /** 줄 이름 — 선택 · 줄 메뉴가 있으면 필수(05 30-5) */
    rowName?: (row: T) => string;
    /** 줄이 없을 때 — 기본 67 */
    empty?: ReactNode;
    isLoading?: boolean;
    /** 뼈대 줄 수 — 페이지 크기를 넘긴다(대런 10) */
    skeletonRows?: number;
    /** 좁을 때 — list: 부모 400 아래(폰) 줄 목록 · 400-639는 표 그대로 가로 넘김(W2 판정 3-5) / scroll: 늘 가로 넘김 */
    narrow?: "list" | "scroll";
    /** 줄 목록 한 칸 — 없으면 열에서 만든다 */
    listItem?: (row: T) => ReactNode;
    /** 이보다 좁으면 표 안에서 넘김 */
    minWidth?: number;
    /** 지금 줄(상세 패널과 이어진 줄) */
    currentId?: string;
    selectionMode?: "none" | "multiple";
    selectedKeys?: readonly string[];
    defaultSelectedKeys?: readonly string[];
    onSelectionChange?: (keys: string[]) => void;
    /** card = 바깥 테두리 + 모서리 · flush = 판 안 */
    variant?: "card" | "flush";
};
export declare function DataTable<T extends {
    id: string;
}>({ columns, rows, rowMenu, rowName, listItem, sortHref, sort, defaultSort, selectionMode, ...rest }: DataTableProps<T>): import("react").JSX.Element;
