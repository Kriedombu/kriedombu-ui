import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type EditableColumn = {
    id: string;
    label: string;
    kind: "text" | "number" | "select" | "read";
    options?: readonly {
        value: string;
        label: string;
    }[];
    /** 기본 number면 true */
    isNumeric?: boolean;
    /** 셀 최소 너비(px) — 기본 72 */
    minWidth?: number;
};
export type EditableCellValue = {
    value: string;
    status?: "warning" | "danger";
    message?: ReactNode;
    isReadOnly?: boolean;
    isDisabled?: boolean;
};
export type EditableRow = {
    id: string;
    /** 셀 이름 「{행 이름} {열 이름}」의 앞 */
    name: string;
    cells: Record<string, EditableCellValue>;
    isReadOnly?: boolean;
    isDisabled?: boolean;
};
export type RowStatus = {
    kind: "saved" | "saving" | "failed";
    text?: ReactNode;
    onRetry?: () => void;
};
export type EditableTableProps = DomProps & {
    /** 표 이름(숨은 caption) */
    label: string;
    columns: readonly EditableColumn[];
    rows: readonly EditableRow[];
    /** 글자마다 */
    onChange: (rowId: string, colId: string, value: string) => void;
    /** 셀을 떠날 때 · Enter — 값이 들어올 때와 같으면 호출하지 않는다(05 30-25) */
    onCommit?: (rowId: string, colId: string, value: string) => void;
    /** 행 저장 결과(첫 셀 아래) — 「저장함」은 앱이 지울 때까지(05 30-28) */
    rowStatus?: Record<string, RowStatus | undefined>;
    /** 행 끝 버튼 — 있으면 그 버튼과 마지막 셀의 Enter가 onSubmitRow(05 30-29) */
    rowAction?: {
        label: string;
    };
    onSubmitRow?: (rowId: string) => void;
    isReadOnly?: boolean;
    isDisabled?: boolean;
    /** 행이 0개일 때 표 대신 — 기본 「표시할 항목이 없습니다」 빈 상태(line) */
    empty?: ReactNode;
};
export declare function EditableTable({ label, columns, rows, onChange, onCommit, rowStatus, rowAction, onSubmitRow, isReadOnly, isDisabled, empty, ...rest }: EditableTableProps): import("react").JSX.Element;
