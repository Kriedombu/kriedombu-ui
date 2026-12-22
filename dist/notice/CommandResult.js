"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 66 명령 결과 슬롯 — 대런 웹 command-result.tsx. 명령한 항목은 목록에서 사라질 수 있어 결과를 목록 위 같은 위치에 둔다
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, } from "react";
import { refocusAfterOverlay } from "../behavior/refocus.js";
import { ReloadButton } from "../button/ReloadButton.js";
import { RetryButton } from "../button/RetryButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { StatusBadge, } from "../status/StatusBadge.js";
import { StatusIcon } from "../status/StatusIcon.js";
import { AlertActions, AlertFrame } from "./Alert.js";
const DEFAULT = "";
const ShowContext = createContext(() => { });
const EntriesContext = createContext({});
export function CommandResultProvider({ initial = null, children, }) {
    const [entries, setEntries] = useState({
        [DEFAULT]: { result: initial, n: 0, isFocused: false },
    });
    const show = useCallback((result, { focus = false, slot = DEFAULT } = {}) => setEntries((v) => ({
        ...v,
        [slot]: { result, n: (v[slot]?.n ?? 0) + 1, isFocused: focus },
    })), []);
    return (_jsx(ShowContext.Provider, { value: show, children: _jsx(EntriesContext.Provider, { value: entries, children: children }) }));
}
/** 결과를 슬롯에 놓는다 — null이면 비운다 */
export const useCommandResult = () => useContext(ShowContext);
/** 결과 슬롯 — 목록 위에 둔다. 늘 있어야 바뀔 때 읽힌다. 비었으면 흐름에서 빠진다 */
export function CommandResultSlot({ id, ...rest }) {
    const copy = useCopy();
    const entry = useContext(EntriesContext)[id ?? DEFAULT];
    const ref = useRef(null);
    const titleId = useId();
    const textId = useId();
    const n = entry?.n ?? 0;
    const isFocused = entry?.isFocused ?? false;
    // 포커스를 받을 때만 tabindex를 단다(GOV.UK Frontend setFocus). 늘 달면 빈 슬롯을 NVDA가 「빈줄」로 읽는다.
    // 옮길 결과가 오면 달고, 포커스가 떠나면 뗀다. 포커스가 있는 동안은 다음 결과 · 비우기에도 떼지 않는다(포커스가 본문으로 사라지지 않게)
    const [isHere, setHere] = useState(false);
    const [left, setLeft] = useState(0);
    useEffect(() => {
        // 확인 다이얼로그가 닫히며 포커스를 연 버튼에 돌려준 뒤에 옮긴다
        if (n && isFocused)
            refocusAfterOverlay(ref.current);
    }, [n, isFocused]);
    const r = entry?.result;
    const isError = r?.kind === "error";
    const title = r?.title ?? (isError ? copy.command.failed : "");
    const text = r?.text ?? (isError && !r.title ? copy.command.failedBody : undefined);
    return (_jsx("div", { ...domProps(rest, "command-result"), id: id, ref: ref, tabIndex: isHere || (r && isFocused && left !== n) ? -1 : undefined, onFocus: (e) => {
            if (e.target === e.currentTarget)
                setHere(true);
        }, onBlur: (e) => {
            // 브라우저 창을 옮긴 것이면(문서의 포커스는 그대로) 두고 본다
            if (e.target !== e.currentTarget ||
                document.activeElement === e.currentTarget)
                return;
            setHere(false);
            setLeft(n);
        }, "data-empty": r ? undefined : "", "aria-live": isFocused ? "off" : "polite", "aria-atomic": "true", className: "kui-command-result", ...(r && {
            role: "group",
            "aria-labelledby": titleId,
            "aria-describedby": text ? textId : undefined,
        }), children: r && (
        // 같은 글을 다시 보내도 읽히게 새로 그린다
        _jsxs(AlertFrame, { tone: isError ? "danger" : "success", titleId: titleId, descriptionId: textId, title: title, description: text, "data-result": r.kind, children: [r.warning && (_jsxs("p", { className: "kui-command-warning", children: [_jsx(StatusIcon, { kind: "warning", size: 14 }), _jsx("span", { children: r.warning })] })), (r.action || r.retry || r.reload) && (_jsxs(AlertActions, { children: [r.retry && (_jsx(RetryButton, { onRetry: r.retry, label: copy.command.retry, size: "sm", "data-slot": "command-retry" })), r.reload && (_jsx(ReloadButton, { size: "sm", "data-slot": "command-reload" })), r.action] }))] }, n)) }));
}
/** 한 줄 상태 글 — 빈 때도 한 줄을 비워 두어 글이 떠도 아래를 밀지 않는다 */
export function StatusLine({ children, tone, size, ...rest }) {
    return (_jsx("p", { ...domProps(rest, "status-line"), role: "status", className: "kui-status-line", children: children && tone ? (_jsx(StatusBadge, { tone: tone, size: size, children: children })) : (children) }));
}
