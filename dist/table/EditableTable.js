"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 115 EditableTable — 표의 칸을 늘 입력 칸으로 두고 그 자리에서 고친다(명세 30의 115 · 05 30-14 · 30-18 · 30-24 - 30-30)
// HTML 표 — 격자(react-aria grid)를 쓰지 않는다: 화살표가 글자 사이를 옮겨야 한다. 저장 시점은 앱(onChange 글자마다 · onCommit 칸 · onSubmitRow 줄)
// 원본: 대런에 없음. 견본 견본.jsx:50-51 · 137 · 비교7.jsx:14-15 · 부품.css:144 · 154
import { Check, X } from "lucide-react";
import { useId, useRef, } from "react";
import { useReady } from "../behavior/use-ready.js";
import { BusyDot } from "../button/BusyMark.js";
import { Button } from "../button/Button.js";
import { Select } from "../choice/Select.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { ScrollShadow } from "../layout/ScrollShadow.js";
import { EmptyState } from "../notice/EmptyState.js";
import { StatusIcon } from "../status/StatusIcon.js";
export function EditableTable({ label, columns, rows, onChange, onCommit, rowStatus, rowAction, onSubmitRow, isReadOnly = false, isDisabled = false, empty, ...rest }) {
    const copy = useCopy();
    const t = copy.editTable;
    const ready = useReady();
    const base = useId();
    // 칸에 들어올 때의 값(Esc) · 마지막으로 알린 값(onCommit을 두 번 부르지 않게)
    const entry = useRef(new Map());
    const sent = useRef(new Map());
    const key = (r, c) => `${r}\u0000${c}`;
    if (!rows.length)
        return (_jsx("div", { ...domProps(rest), "data-slot": "editable-table", "data-empty": "", children: empty ?? _jsx(EmptyState, { variant: "line", title: copy.list.emptyNone }) }));
    const commit = (r, c, v) => {
        const k = key(r, c);
        if (sent.current.get(k) === v)
            return;
        sent.current.set(k, v);
        onCommit?.(r, c, v);
    };
    const editable = columns.filter((c) => c.kind !== "read");
    const last = editable.at(-1)?.id;
    // 열 폭은 칸 최소 폭의 비율로 고정한다 — 메시지 · 값이 바뀌어도 열 폭 변화 0(웹킷은 자동 배치에서 메시지가 폭을 흔든다)
    const widths = [
        ...columns.map((c) => (c.minWidth ?? 72) + 16),
        ...(rowAction ? [96] : []),
    ];
    const total = widths.reduce((a, b) => a + b, 0);
    return (_jsx("div", { ...domProps(rest), "data-slot": "editable-table", className: "kui-etable", "data-disabled": isDisabled ? "" : undefined, children: _jsx(ScrollShadow, { orientation: "horizontal", size: 24, children: _jsxs("table", { className: "kui-etable-table", style: { minWidth: total }, children: [_jsx("caption", { className: "kui-sr-only", children: label }), _jsx("colgroup", { children: widths.map((w, i) => (_jsx("col", { style: { width: `${(w / total) * 100}%` } }, i))) }), _jsx("thead", { children: _jsxs("tr", { children: [columns.map((c) => (_jsx("th", { scope: "col", "data-numeric": (c.isNumeric ?? c.kind === "number") ? "" : undefined, children: c.label }, c.id))), rowAction && (_jsx("th", { scope: "col", children: _jsx("span", { className: "kui-sr-only", children: rowAction.label }) }))] }) }), _jsx("tbody", { children: rows.map((row, ri) => {
                            const st = rowStatus?.[row.id];
                            return (_jsxs("tr", { "data-row-id": row.id, children: [columns.map((col, ci) => {
                                        const cell = row.cells[col.id] ?? { value: "" };
                                        const k = key(row.id, col.id);
                                        const name = t.cellLabel(row.name, col.label);
                                        const msgId = `${base}-${ri}-${ci}`;
                                        const numeric = col.isNumeric ?? col.kind === "number";
                                        const locked = isReadOnly || row.isReadOnly || cell.isReadOnly || false;
                                        const off = isDisabled || row.isDisabled || cell.isDisabled || false;
                                        const msg = cell.message ? (_jsxs("p", { id: msgId, className: "kui-etable-msg", "data-tone": cell.status, children: [cell.status && (_jsx(StatusIcon, { kind: cell.status, size: 14 })), _jsx("span", { children: cell.message })] })) : null;
                                        const status = ci === 0 ? (_jsxs(_Fragment, { children: [_jsxs("div", { role: "status", className: "kui-etable-status", children: [st?.kind === "saved" && (_jsxs("span", { className: "kui-etable-msg", "data-tone": "saved", children: [_jsx(Check, { size: 14, "aria-hidden": "true" }), _jsx("span", { children: st.text ?? t.saved })] })), st?.kind === "saving" && (_jsxs("span", { className: "kui-etable-msg", "data-tone": "saving", children: [_jsx(BusyDot, {}), _jsx("span", { children: st.text ?? t.saving })] }))] }), st?.kind === "failed" && (_jsxs("div", { role: "alert", className: "kui-etable-msg", "data-tone": "danger", children: [_jsx(X, { size: 14, "aria-hidden": "true" }), _jsx("span", { children: st.text ?? t.failed }), st.onRetry && (_jsx(Button, { variant: "text", size: "sm", "data-print-hide": "", onPress: st.onRetry, children: t.retry }))] }))] })) : null;
                                        if (col.kind === "read")
                                            return (_jsxs("td", { "data-kind": "read", "data-numeric": numeric ? "" : undefined, children: [_jsx("span", { className: "kui-etable-read", children: cell.value }), msg, status] }, col.id));
                                        if (col.kind === "select")
                                            return (_jsxs("td", { "data-kind": "select", style: { minWidth: col.minWidth ?? 72 }, children: [_jsx("div", { "data-slot": "editable-cell", "data-invalid": cell.status === "danger" ? "" : undefined, "data-tone": cell.status, children: _jsx(Select, { "aria-label": name, "aria-describedby": cell.message ? msgId : undefined, options: col.options ?? [], value: cell.value || null, isReadOnly: locked, isDisabled: off || !ready, isInvalid: cell.status === "danger", onChange: (v) => {
                                                                const val = v ?? "";
                                                                onChange(row.id, col.id, val);
                                                                commit(row.id, col.id, val);
                                                            } }) }), msg, status] }, col.id));
                                        return (_jsxs("td", { "data-kind": col.kind, "data-numeric": numeric ? "" : undefined, style: { minWidth: col.minWidth ?? 72 }, children: [_jsx("div", { "data-slot": "editable-cell", "data-invalid": cell.status === "danger" ? "" : undefined, "data-tone": cell.status, "data-readonly": locked ? "" : undefined, "data-disabled": off ? "" : undefined, children: _jsx("input", { className: "kui-etable-input", "data-focus-target": "", "aria-label": name, "aria-invalid": cell.status === "danger" || undefined, "aria-describedby": cell.message ? msgId : undefined, inputMode: numeric ? "decimal" : undefined, value: cell.value, readOnly: locked, 
                                                        // 붙기 전에는 받지 않는다(05 30-7) — 모양은 그대로
                                                        disabled: off || !ready, onFocus: (e) => {
                                                            entry.current.set(k, e.currentTarget.value);
                                                            if (!sent.current.has(k))
                                                                sent.current.set(k, e.currentTarget.value);
                                                        }, onChange: (e) => onChange(row.id, col.id, e.currentTarget.value), onBlur: (e) => !locked &&
                                                            commit(row.id, col.id, e.currentTarget.value), onKeyDown: (e) => {
                                                            if (e.nativeEvent.isComposing ||
                                                                e.keyCode === 229)
                                                                return;
                                                            if (e.key === "Enter") {
                                                                // 확정만 — 폼을 제출하지 않는다
                                                                e.preventDefault();
                                                                if (locked)
                                                                    return;
                                                                commit(row.id, col.id, e.currentTarget.value);
                                                                if (rowAction && col.id === last)
                                                                    onSubmitRow?.(row.id);
                                                            }
                                                            else if (e.key === "Escape") {
                                                                const was = entry.current.get(k);
                                                                // 바뀐 칸만 되돌리고 거기서 멈춘다(05 30-26) — 안 바뀌었으면 창의 것
                                                                if (was !== undefined &&
                                                                    was !== e.currentTarget.value) {
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                    onChange(row.id, col.id, was);
                                                                }
                                                            }
                                                        } }) }), msg, status] }, col.id));
                                    }), rowAction && (_jsx("td", { "data-kind": "action", children: _jsx(Button, { variant: "outline", size: "xs", "data-print-hide": "", isDisabled: isDisabled || row.isDisabled || !ready, onPress: () => onSubmitRow?.(row.id), "aria-label": `${row.name} ${rowAction.label}`, children: rowAction.label }) }))] }, row.id));
                        }) })] }) }) }));
}
