import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { EmptyState } from "../notice/EmptyState.js";
import { TableText } from "./table-text.js";
export function TotalsList({ items, total, note, empty, ...rest }) {
    if (!items.length && !total)
        return (_jsx("div", { ...domProps(rest), "data-slot": "totals-list", "data-empty": "", children: empty ?? (_jsx(EmptyState, { variant: "line", title: _jsx(TableText, { pick: "list.emptyNone" }) })) }));
    return (_jsxs("dl", { ...domProps(rest), "data-slot": "totals-list", className: "kui-totals", children: [items.map((it, i) => (_jsxs("div", { className: "kui-totals-row", children: [_jsx("dt", { className: "kui-totals-name", children: it.label }), _jsx("dd", { className: "kui-totals-value", children: it.value })] }, it.key ?? i))), total && (
            // 줄 없이 합계만이면 위 선이 없다(05 30-14)
            _jsxs("div", { className: "kui-totals-row", "data-total": "", "data-alone": items.length ? undefined : "", children: [_jsx("dt", { className: "kui-totals-name", children: total.label }), _jsx("dd", { className: "kui-totals-value", children: total.value }), note && _jsx("dd", { className: "kui-totals-note", children: note })] }))] }));
}
