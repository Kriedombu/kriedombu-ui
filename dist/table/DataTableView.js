"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 39 DataTable의 행 · 셀 요소 — 여기서만 만든다(명세 30의 0.6). 셀 내용은 DataTable.tsx가 서버에서 만든 것
// 두 가지(표 · 리스트)를 그리고 부모 너비 400으로 하나만 보인다(리스트는 폰 — 400 아래만 · 400-639는 표 그대로 가로 스크롤).
// 숨은 것은 display:none이라 셀 안에 id를 쓰지 않는다(0.3). 고정 열 · 왼쪽만 바램은 640 아래 그대로
import { Checkbox as HeroCheckbox, Table } from "@heroui/react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { useRef, useState, } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { useReady } from "../behavior/use-ready.js";
import { useWidth } from "../behavior/use-reduced-motion.js";
import { SortMenu } from "../choice/SortMenu.js";
import { useControlled } from "../choice/use-controlled.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { ScrollShadow } from "../layout/ScrollShadow.js";
import { EmptyState } from "../notice/EmptyState.js";
import { Skeleton } from "../status/Skeleton.js";
import { DetailList } from "./DetailList.js";
/** 스켈레톤 첫 열 너비(%) — 돌려 쓴다(대런 :61 · 명세 0.4) */
const SKELETON_W = [72, 56, 64, 48, 80, 60];
/** 고정 열이 붙는 너비 — 부모 640 아래 */
const NARROW = 640;
/** 지금 행(39+ · 3A) — react-aria 행은 aria-current를 걸러 내므로 행 요소를 직접 그려 서버 첫 렌더부터 둔다 */
const currentRow = (props) => (
// 가상 목록(div)은 쓰지 않는다 — 늘 tr
_jsx("tr", { ...props, "aria-current": "true" }));
/** 헤더 셀 — react-aria가 정렬 여부와 상관없이 거는 onClick을 뺀다. React가 onclick을 달면 Chromium이 「누를 수 있음」을 내보내
 *  NVDA가 정렬 없는 헤더에 「클릭 가능」을 붙인다. 정렬하는 헤더는 쓰지 않는다 */
function plainHead(label) {
    return function PlainHead(props) {
        const p = { ...props };
        delete p.onClick;
        return _jsx("th", { ...p, "aria-label": label ?? p["aria-label"] });
    };
}
const NONE = [];
/** 28 Checkbox와 같은 네모(터치 영역 = Content) */
const Box = () => (_jsx(HeroCheckbox.Content, { className: "kui-choice-row", children: _jsx(HeroCheckbox.Control, { className: "kui-choice-box", "data-kind": "check", children: _jsx(HeroCheckbox.Indicator, { className: "kui-choice-tick" }) }) }));
/** 행에 포커스가 있을 때 Enter · Space → 그 행의 첫 링크(대런 :86-95). 선택 표의 Space는 선택(05 30-4) */
const rowKey = (selection) => (e) => {
    if (e.key !== "Enter" && e.key !== " ")
        return;
    if (e.key === " " && selection)
        return;
    const el = e.target;
    const role = el.getAttribute?.("role");
    if (role !== "row" && role !== "gridcell" && role !== "rowheader")
        return;
    // 셀이면 그 셀의 링크, 없으면 그 행의 첫 링크
    const a = (role === "row" ? null : el.querySelector("a[href]")) ??
        el.closest('[role="row"]')?.querySelector("a[href]");
    if (!a)
        return;
    e.preventDefault();
    e.stopPropagation();
    a.click();
};
const CELLS = new Set(["row", "gridcell", "rowheader", "columnheader"]);
const OVERLAY = '[role="menu"], [role="dialog"], [role="alertdialog"], [data-slot="popover"]';
/** 메뉴 · 다이얼로그가 닫혀 포커스가 돌아올 때 react-aria는 표를 멈춤 하나로 보고 셀 · 행으로 옮긴다 — 연 버튼으로 다시(명세 40 Esc · 56) */
const useReturnFocus = () => {
    const last = useRef(null);
    return (e) => {
        const t = e.target;
        // 포털(메뉴 · 다이얼로그)의 포커스도 React 나무를 타고 오른다 — 표 DOM 안의 것만 본다
        if (!e.currentTarget.contains(t))
            return;
        if (!CELLS.has(t.getAttribute("role") ?? "")) {
            last.current = t;
            return;
        }
        const back = last.current;
        const from = e.relatedTarget;
        const fromOverlay = !from || !from.isConnected || from.closest(OVERLAY);
        if (back?.isConnected && back !== t && t.contains(back) && fromOverlay)
            requestAnimationFrame(() => {
                if (document.activeElement === t)
                    back.focus();
            });
    };
};
/** 선택 표에서 행을 마우스로 누르면 선택되는 react-aria 동작을 막는다 — 글 선택이 막히고 누르는 것은 링크 · 체크뿐(명세 0.2) */
const pressGuard = (e) => {
    const t = e.target;
    if (!t.closest('a, button, input, label, [role="button"], [role="checkbox"], [slot="selection"]'))
        e.stopPropagation();
};
/** 뼈대 줄은 읽지 않는다 — 머리 열 칸이 글 없는 rowheader라(axe empty-table-header · Carbon DataTableSkeleton도 같은 패턴) 줄을 접근성 트리에서 뺀다.
 *  표 이름 · 상태 글이 「불러오는 중」을 알린다. react-aria Row는 aria-hidden 속성을 걸러 내서(filterDOMProps) 요소에 직접 단다 — inert는 통과(포커스도 받지 않음) */
const hideSkeletonRow = (el) => {
    el?.setAttribute("aria-hidden", "true");
};
export function DataTableView({ label, columns, rows, hasMenu, canSort, sort, defaultSort, onSortChange, sortHrefs, empty, isLoading = false, skeletonRows = 10, narrow = "list", listBelow = 400, minWidth = 760, currentId, selectionMode, selectedKeys, defaultSelectedKeys = NONE, onSelectionChange, variant = "card", ...rest }) {
    const copy = useCopy();
    const ready = useReady();
    const root = useRef(null);
    const returnFocus = useReturnFocus();
    const width = useWidth(root);
    const [sortNow, setSort] = useControlled(sort, defaultSort, onSortChange && ((v) => v && onSortChange(v)));
    const [picked, setPicked] = useControlled(selectedKeys, defaultSelectedKeys, onSelectionChange && ((k) => onSelectionChange([...k])));
    const selection = selectionMode === "multiple";
    const hasPin = columns.some((c) => c.pin === "end");
    // 붙지 않은 너비에서는 양쪽, 붙으면 왼쪽만 바랜다(05 30-2)
    const fadeEdge = hasPin && width > 0 && width < NARROW ? "start" : "both";
    const head = columns.find((c) => c.isRowHeader) ?? columns[0];
    const headIndex = columns.indexOf(head);
    const sortable = (c) => canSort && Boolean(c.isSortable) && !isLoading;
    const emptyNode = empty ?? _jsx(EmptyState, { title: copy.table.empty });
    const busyLabel = copy.table.loadingLabel(label);
    // 다 불러오면 건수를 한 번 읽는다(05 30-43). 숨은 role=status는 늘 있다
    const [wasLoading, setWasLoading] = useState(isLoading);
    const [said, setSaid] = useState(isLoading ? copy.table.loadingStatus(label) : "");
    if (wasLoading !== isLoading) {
        setWasLoading(isLoading);
        setSaid(isLoading
            ? copy.table.loadingStatus(label)
            : copy.table.loaded(label, rows.length));
    }
    /** 링크 정렬 — 갈 곳의 링크를 누른다(앱의 링크 컴포넌트가 replace로 옮긴다) */
    const follow = (key) => root.current
        ?.querySelector(`a[data-sort-to="${CSS.escape(key)}"]`)
        ?.click();
    const changeSort = (next) => {
        if (sortHrefs?.[next.column]) {
            follow(`${next.column}:next`);
            onSortChange?.(next);
            return;
        }
        setSort(next);
    };
    const icon = (dir) => (_jsx("span", { className: "kui-table-sort-icon", "aria-hidden": "true", children: dir === "ascending" ? (_jsx(ArrowUp, { size: 14 })) : dir === "descending" ? (_jsx(ArrowDown, { size: 14 })) : (_jsx(ChevronsUpDown, { size: 14 })) }));
    const title = (c) => c.label || _jsx("span", { className: "kui-sr-only", children: c.srLabel ?? c.id });
    const header = (c) => {
        const can = sortable(c);
        const href = sortHrefs?.[c.id]?.next;
        return (_jsx(Table.Column, { id: c.id, isRowHeader: c === head, allowsSorting: can, 
            // 정렬 설명(「… 열을 기준으로 정렬됨」)의 열 이름 — 헤더 셀이 함수라 비었다
            textValue: c.label || c.srLabel || c.id, render: can ? undefined : plainHead(), className: "kui-table-th", "data-numeric": c.isNumeric ? "" : undefined, "data-pinned": c.pin ? "" : undefined, style: c.width ? { width: c.width } : undefined, children: ({ sortDirection }) => (_jsxs(_Fragment, { children: [can && href ? (_jsxs(AppLink, { href: href, replace: true, scroll: false, prefetch: false, "data-sort-to": `${c.id}:next`, className: "kui-table-sort", 
                        // 하이드레이션 후에는 헤더 셀이 키를 받는다 — 링크는 자바스크립트 없을 때의 길
                        tabIndex: ready ? -1 : undefined, onPointerDown: (e) => e.stopPropagation(), onClick: (e) => e.stopPropagation(), onKeyDown: (e) => {
                            if (e.key === "Enter")
                                e.stopPropagation();
                        }, children: [title(c), icon(sortDirection)] })) : can ? (_jsxs("span", { className: "kui-table-sort", children: [title(c), icon(sortDirection)] })) : (_jsx("span", { className: "kui-table-th-text", children: title(c) })), c.fit && c.fit.length > 0 && (_jsx("span", { className: "kui-table-fit", "aria-hidden": "true", children: c.fit.map((f, i) => (_jsx("span", { children: f }, i))) }))] })) }, c.id));
    };
    const cellAttrs = (c) => ({
        className: "kui-table-td",
        "data-numeric": c.isNumeric ? "" : undefined,
        "data-nowrap": c.isNowrap ? "" : undefined,
        "data-pinned": c.pin ? "" : undefined,
    });
    const skeletonRowsWide = Array.from({ length: skeletonRows }, (_, i) => (_jsx(Table.Row, { id: `sk-${i}`, className: "kui-table-tr", inert: true, ref: hideSkeletonRow, children: [
            ...(selection
                ? [_jsx(Table.Cell, { className: "kui-table-td" }, "__select")]
                : []),
            ...columns.map((c, ci) => (_jsx(Table.Cell, { ...cellAttrs(c), children: _jsx("span", { className: "kui-table-skeleton", children: _jsx(Skeleton, { width: `${ci === headIndex ? SKELETON_W[i % SKELETON_W.length] : c.isNumeric ? 40 : 56}%` }) }) }, c.id))),
            ...(hasMenu
                ? [
                    _jsx(Table.Cell, { className: "kui-table-td kui-table-menu", "data-pinned": hasPin ? "" : undefined }, "__menu"),
                ]
                : []),
        ] }, `sk-${i}`)));
    const wide = (_jsx("div", { className: "kui-table-wide", children: _jsx(Table, { variant: "secondary", className: "kui-table-frame", "aria-busy": isLoading || undefined, children: _jsx(ScrollShadow, { orientation: "horizontal", size: 24, fadeEdge: fadeEdge, children: _jsx("div", { className: "kui-table-keys", onKeyDownCapture: rowKey(selection), onFocusCapture: returnFocus, onPointerDownCapture: selection ? pressGuard : undefined, children: _jsxs(Table.Content, { "aria-label": isLoading ? busyLabel : label, className: "kui-table-grid", style: { minWidth }, sortDescriptor: sortNow, onSortChange: isLoading
                            ? undefined
                            : (d) => changeSort({
                                column: String(d.column),
                                direction: d.direction,
                            }), selectionMode: selection ? "multiple" : "none", selectionBehavior: "toggle", selectedKeys: selection ? new Set(picked) : undefined, onSelectionChange: selection
                            ? (s) => setPicked(s === "all" ? rows.map((r) => r.id) : [...s].map(String))
                            : undefined, children: [_jsx(Table.Header, { className: "kui-table-head", children: [
                                    ...(selection
                                        ? [
                                            _jsx(Table.Column, { id: "__select", className: "kui-table-th kui-table-check", textValue: copy.table.selectColumn, render: plainHead(copy.table.selectColumn), children: _jsx(HeroCheckbox, { slot: "selection", "aria-label": copy.table.selectAll, className: "kui-choice kui-choice-alone", isDisabled: !ready || isLoading || !rows.length, children: _jsx(Box, {}) }) }, "__select"),
                                        ]
                                        : []),
                                    ...columns.map(header),
                                    ...(hasMenu
                                        ? [
                                            _jsx(Table.Column, { id: "__menu", className: "kui-table-th kui-table-menu", render: plainHead(), "data-pinned": hasPin ? "" : undefined, children: _jsx("span", { className: "kui-sr-only", children: copy.table.more }) }, "__menu"),
                                        ]
                                        : []),
                                ] }), _jsx(Table.Body, { className: "kui-table-body", renderEmptyState: () => (_jsx("div", { className: "kui-table-empty", children: emptyNode })), children: isLoading
                                    ? skeletonRowsWide
                                    : rows.map((r) => (_jsx(Table.Row, { id: r.id, className: "kui-table-tr", "data-row-id": r.id, "data-current": r.id === currentId ? "" : undefined, render: r.id === currentId ? currentRow : undefined, children: [
                                            ...(selection
                                                ? [
                                                    _jsx(Table.Cell, { className: "kui-table-td kui-table-check", children: _jsx(HeroCheckbox, { slot: "selection", "aria-label": copy.table.selectRow(r.name ?? r.id), className: "kui-choice kui-choice-alone", isDisabled: !ready, children: _jsx(Box, {}) }) }, "__select"),
                                                ]
                                                : []),
                                            ...columns.map((c, ci) => (_jsx(Table.Cell, { ...cellAttrs(c), children: r.cells[ci] }, c.id))),
                                            ...(hasMenu
                                                ? [
                                                    _jsx(Table.Cell, { className: "kui-table-td kui-table-menu", "data-pinned": hasPin ? "" : undefined, children: r.menu }, "__menu"),
                                                ]
                                                : []),
                                        ] }, r.id))) })] }) }) }) }) }));
    // ── 좁은 너비의 리스트(narrow="list")
    const fields = columns.filter((c) => c !== head && !c.hideInList && !c.bareInList);
    const bare = columns.filter((c) => c !== head && c.bareInList);
    const sortColumns = columns.filter(sortable);
    const sortValue = sortNow ? `${sortNow.column}:${sortNow.direction}` : "";
    const listSort = sortColumns.length > 0 && (_jsxs("div", { className: "kui-table-list-sort", children: [_jsx(SortMenu, { options: sortColumns.flatMap((c) => [
                    {
                        value: `${c.id}:ascending`,
                        label: copy.table.sortBy(c.label || c.srLabel || c.id, true),
                    },
                    {
                        value: `${c.id}:descending`,
                        label: copy.table.sortBy(c.label || c.srLabel || c.id, false),
                    },
                ]), value: sortValue, onChange: (v) => {
                    const [column, direction] = v.split(":");
                    if (sortHrefs?.[column]) {
                        follow(v);
                        onSortChange?.({ column, direction });
                    }
                    else
                        setSort({ column, direction });
                } }), sortHrefs && (_jsx("span", { hidden: true, children: sortColumns.flatMap((c) => ["ascending", "descending"].map((d) => (_jsx(AppLink, { href: sortHrefs[c.id][d], replace: true, scroll: false, prefetch: false, tabIndex: -1, "data-sort-to": `${c.id}:${d}` }, `${c.id}:${d}`)))) }))] }));
    const allOn = rows.length > 0 && rows.every((r) => picked.includes(r.id));
    const someOn = !allOn && rows.some((r) => picked.includes(r.id));
    const toggle = (id, on) => setPicked(on ? [...picked, id] : picked.filter((k) => k !== id));
    const check = (name, isSelected, onChange, isIndeterminate = false) => (_jsx(HeroCheckbox, { "aria-label": name, className: "kui-choice kui-choice-alone", isSelected: isSelected, isIndeterminate: isIndeterminate, onChange: onChange, isDisabled: !ready, children: _jsx(Box, {}) }));
    const item = (r) => r.item ?? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "kui-table-item-head", children: [_jsx("div", { className: "kui-table-item-title", children: r.cells[headIndex] }), r.menu] }), fields.length > 0 && (_jsx(DetailList, { variant: "bare", items: fields.map((c) => ({
                    key: c.id,
                    label: c.label || c.srLabel || c.id,
                    value: r.cells[columns.indexOf(c)],
                })) })), bare.length > 0 && (_jsx("div", { className: "kui-table-item-bare", children: bare.map((c) => (_jsx("span", { children: r.cells[columns.indexOf(c)] }, c.id))) }))] }));
    const list = narrow === "list" && (_jsxs("div", { className: "kui-table-list", "aria-busy": isLoading || undefined, children: [listSort, isLoading ? (_jsx("ul", { className: "kui-table-items", "aria-label": busyLabel, children: Array.from({ length: skeletonRows }, (_, i) => (_jsx("li", { className: "kui-table-item", children: _jsxs("div", { className: "kui-table-item-body kui-table-skeleton", children: [_jsx(Skeleton, { width: `${SKELETON_W[i % SKELETON_W.length]}%` }), _jsx(Skeleton, { width: "40%" })] }) }, i))) })) : rows.length ? (_jsxs(_Fragment, { children: [selection && (_jsxs("div", { className: "kui-table-item kui-table-all", children: [check(copy.table.selectAll, allOn, (v) => setPicked(v ? rows.map((r) => r.id) : []), someOn), _jsx("span", { "aria-hidden": "true", children: copy.table.selectAll })] })), _jsx("ul", { className: "kui-table-items", "aria-label": label, children: rows.map((r) => {
                            const on = picked.includes(r.id);
                            return (_jsxs("li", { className: "kui-table-item", "data-row-id": r.id, "data-current": r.id === currentId ? "" : undefined, "aria-current": r.id === currentId ? "true" : undefined, "data-selected": selection && on ? "" : undefined, children: [selection &&
                                        check(copy.table.selectRow(r.name ?? r.id), on, (v) => toggle(r.id, v)), _jsx("div", { className: "kui-table-item-body", children: item(r) })] }, r.id));
                        }) })] })) : (_jsx("div", { className: "kui-table-empty", children: emptyNode }))] }));
    return (_jsxs("div", { ...domProps(rest, "data-table"), ref: root, "data-variant": variant, "data-narrow": narrow, "data-list-below": narrow === "list" && listBelow !== 400 ? listBelow : undefined, "data-has-pin": hasPin ? "" : undefined, "data-has-menu": hasMenu ? "" : undefined, className: "kui-table", children: [_jsxs("div", { className: "kui-table-box", children: [wide, list] }), _jsx("p", { role: "status", className: "kui-sr-only", children: said })] }));
}
