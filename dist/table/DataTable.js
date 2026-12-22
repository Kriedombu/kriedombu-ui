import { jsx as _jsx } from "react/jsx-runtime";
import { DataTableView } from "./DataTableView.js";
import { nextSort, } from "./table-types.js";
export function DataTable({ columns, rows, rowMenu, rowName, listItem, sortHref, sort, defaultSort, selectionMode = "none", ...rest }) {
    // 개발 때만 던진다 — 운영에서는 행 id로 이름을 대신한다(DataTableView r.name ?? r.id)
    if (process.env.NODE_ENV !== "production" &&
        (selectionMode !== "none" || rowMenu) &&
        !rowName)
        throw new Error("DataTable: 선택이나 행 메뉴가 있으면 rowName이 필요합니다");
    if (process.env.NODE_ENV !== "production") {
        // 열 숨김(hideBelow) — 행 머리 열 · 고정 열은 숨기지 않는다(행 이름 · 늘 보이는 동작이 사라짐)
        const head = columns.find((c) => c.isRowHeader) ?? columns[0];
        for (const c of columns) {
            const hide = c.hideBelow;
            if (!hide)
                continue;
            if (c === head || c.pin)
                throw new Error(`DataTable: 행 머리 열 · 고정 열(pin)은 hideBelow로 숨기지 않습니다 — ${c.id}`);
            const below = rest.listBelow ?? 400;
            if ((rest.narrow ?? "list") === "list" && hide <= below)
                console.warn(`kriedombu-ui DataTable: ${c.id} 열의 hideBelow ${hide}가 리스트로 바뀌는 너비(listBelow ${below}) 이하라 효과가 없습니다.`);
        }
    }
    // 함수(cell)는 클라이언트로 전달하지 않는다
    const cols = columns.map((c) => Object.fromEntries(Object.entries(c).filter(([k]) => k !== "cell")));
    const now = sort ?? defaultSort;
    // 열마다 헤더를 누르면 갈 곳(next)과 리스트의 정렬 메뉴가 갈 두 방향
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
