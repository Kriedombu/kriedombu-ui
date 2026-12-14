import type { ReactNode } from "react";
import type { DomProps } from "../core/dom-props.ts";
import { type Column, type TableSort } from "./table-types.ts";
export type DataTableProps<T extends {
    id: string;
}> = DomProps & {
    /** 표와 리스트의 접근 가능한 이름 */
    label: string;
    columns: Column<T>[];
    rows: readonly T[];
    /** 지금 정렬 — sort · defaultSort · onSortChange · sortHref가 다 없으면 정렬 헤더를 그리지 않는다. 정렬은 앱(서버)이 한다 */
    sort?: TableSort;
    defaultSort?: TableSort;
    onSortChange?: (sort: TableSort) => void;
    /** 정렬을 링크로 — 자바스크립트 없이도 된다(05 30-7). 이동은 replace(05 70-7) */
    sortHref?: (sort: TableSort) => string;
    /** 끝 열에 40 RowMenu */
    rowMenu?: (row: T) => ReactNode;
    /** 행 이름 — 선택 · 행 메뉴가 있으면 필수(05 30-5) */
    rowName?: (row: T) => string;
    /** 줄이 없을 때 — 기본 67 */
    empty?: ReactNode;
    isLoading?: boolean;
    /** 스켈레톤 행 수 — 페이지 크기를 전달한다(대런 10) */
    skeletonRows?: number;
    /** 좁을 때 — list: 부모 400 아래(폰) 리스트 · 400-639는 표 그대로 가로 스크롤 / scroll: 늘 가로 스크롤 */
    narrow?: "list" | "scroll";
    /** 리스트 한 항목 — 없으면 열에서 만든다 */
    listItem?: (row: T) => ReactNode;
    /** 이보다 좁으면 표 안에서 넘김 */
    minWidth?: number;
    /** 지금 행(상세 패널과 이어진 행) */
    currentId?: string;
    selectionMode?: "none" | "multiple";
    selectedKeys?: readonly string[];
    defaultSelectedKeys?: readonly string[];
    onSelectionChange?: (keys: string[]) => void;
    /** card = 바깥 테두리 + radius · flush = 패널 안 */
    variant?: "card" | "flush";
};
export declare function DataTable<T extends {
    id: string;
}>({ columns, rows, rowMenu, rowName, listItem, sortHref, sort, defaultSort, selectionMode, ...rest }: DataTableProps<T>): import("react").JSX.Element;
