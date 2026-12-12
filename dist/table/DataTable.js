import { jsx as _jsx } from "react/jsx-runtime";
import { DataTableView } from "./DataTableView.js";
import { nextSort, } from "./table-types.js";
export function DataTable({ columns, rows, rowMenu, rowName, listItem, sortHref, sort, defaultSort, selectionMode = "none", ...rest }) {
    // 개발 때만 던진다 — 운영에서는 줄 id로 이름을 대신한다(DataTableView r.name ?? r.id · 결정 198 ④)
    if (process.env.NODE_ENV !== "production" &&
        (selectionMode !== "none" || rowMenu) &&
        !rowName)
        throw new Error("DataTable: 선택이나 줄 메뉴가 있으면 rowName이 필요합니다");
    // 함수(cell)는 클라이언트로 넘기지 않는다
    const cols = columns.map((c) => Object.fromEntries(Object.entries(c).filter(([k]) => k !== "cell")));
    const now = sort ?? defaultSort;
    // 열마다 머리를 누르면 갈 곳(next)과 줄 목록의 정렬 메뉴가 갈 두 방향
    const sortHrefs = sortHref
        ? Object.fromEntries(columns
            .filter((c) => c.isSortable)
            .map((c) => [
            c.id,
            {
                next: sortHref(nextSort(now, c.id)),
                ascending: sortHref({ column: c.id, direction: "ascending" }),
                descending: sortHref({ column: c.id, direction: "descending" }),
            },
        ]))
        : undefined;
    return (_jsx(DataTableView, { ...rest, columns: cols, rows: rows.map((r) => ({
            id: r.id,
            name: rowName?.(r),
            cells: columns.map((c) => c.cell(r)),
            menu: rowMenu?.(r),
            item: listItem?.(r),
        })), hasMenu: Boolean(rowMenu), sort: sort, defaultSort: defaultSort, sortHrefs: sortHrefs, canSort: Boolean(sort || defaultSort || rest.onSortChange || sortHref), selectionMode: selectionMode }));
}
