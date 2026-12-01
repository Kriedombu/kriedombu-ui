"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 42-2 LineCard — 담은 줄 카드(명세 30의 42-2 · 05 30-3 · 30-15 · 30-16 · 30-17 · 30-18 · 30-20)
// 사진 | 내용 | 오른쪽(수량 · 금액 · 삭제). 위에 43과 같은 알림 줄(05 30-3 — 담은 줄은 목록 위). 업무 값은 앱이 채운다
// 원본: 대런 웹 components/cart/cart-view.tsx:93-246 · 258-395 · quotes/basket-view.tsx:187-293 · 견본 되살림-A.jsx:265-305 · 부품.css:245-248 · 259
import { Trash2 } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { useReady } from "../behavior/use-ready.js";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { StatusIcon } from "../status/StatusIcon.js";
const Ctx = createContext(null);
/** 줄 안에서 — 저장 중인지(수량 칸을 읽기 전용으로) */
export function useLineCard() {
    const c = useContext(Ctx);
    return { isBusy: c?.isBusy ?? false, name: c?.line.name ?? "" };
}
export function LineCardList({ label, lines, renderLine, onRemove, onUndo, busyId = null, empty, ...rest }) {
    const copy = useCopy().lineCard;
    const [removed, setRemoved] = useState(null);
    const [undoFailed, setUndoFailed] = useState(false);
    const [restored, setRestored] = useState(false);
    const [failed, setFailed] = useState([]);
    const working = useRef(new Set());
    const focusTo = useRef(null);
    const root = useRef(null);
    // 그린 뒤 초점 — 줄이 빠지거나 돌아온 다음
    useEffect(() => {
        const to = focusTo.current;
        if (!to)
            return;
        const el = to === "undo"
            ? root.current?.querySelector("[data-line-undo]")
            : root.current?.querySelector(`[data-line-remove="${CSS.escape(to)}"]`);
        if (!el)
            return;
        focusTo.current = null;
        el.focus();
    }, [lines, removed]);
    const remove = async (line) => {
        if (busyId !== null || working.current.has(line.id))
            return;
        working.current.add(line.id);
        const at = lines.findIndex((l) => l.id === line.id);
        let ok = false;
        try {
            ok = await onRemove(line.id);
        }
        catch {
            ok = false;
        }
        working.current.delete(line.id);
        if (ok === false) {
            setFailed((f) => [...f, line.id]);
            return;
        }
        setFailed((f) => f.filter((x) => x !== line.id));
        const next = lines[at + 1] ?? lines[at - 1];
        focusTo.current = next ? next.id : "undo";
        setUndoFailed(false);
        setRestored(false);
        setRemoved(line);
    };
    const undo = async () => {
        if (!removed || working.current.has("undo"))
            return;
        working.current.add("undo");
        let ok = false;
        try {
            ok = await onUndo(removed.id);
        }
        catch {
            ok = false;
        }
        working.current.delete("undo");
        if (ok === false) {
            setUndoFailed(true);
            return;
        }
        focusTo.current = removed.id;
        setRemoved(null);
        setRestored(true);
    };
    const said = removed
        ? `${copy.removed(removed.name)}${undoFailed ? ` ${copy.undoFailed}` : ""}`
        : restored
            ? copy.restored
            : "";
    return (_jsxs("div", { ...domProps(rest), ref: root, "data-slot": "line-card-list", className: "kui-lines-box", children: [_jsxs("div", { className: "kui-lines-notice", "data-shown": removed ? "" : undefined, children: [_jsx("p", { role: "status", className: "kui-lines-said", children: _jsx("span", { className: removed ? undefined : "kui-sr-only", children: said }) }), removed && (_jsx(Button, { variant: "outline", size: "sm", "data-line-undo": "", onPress: undo, isDisabled: busyId !== null, children: copy.undo }))] }), lines.length ? (_jsx("ul", { "aria-label": label, className: "kui-lines", children: lines.map((line) => (_jsx(Ctx.Provider, { value: {
                        line,
                        isBusy: busyId !== null,
                        remove: () => void remove(line),
                        failed: failed.includes(line.id),
                    }, children: renderLine(line) }, line.id))) })) : (empty)] }));
}
export function LineCard({ media, code, title, href, description, mark, notice, error, quantity, adjusted, amount, ...rest }) {
    const copy = useCopy().lineCard;
    const ready = useReady();
    const c = useContext(Ctx);
    const bad = notice?.tone === "danger" || Boolean(error) || c?.failed;
    return (_jsxs("li", { ...domProps(rest), "data-slot": "line-card", "data-line": c?.line.id, "data-bad": bad ? "" : undefined, className: "kui-line", children: [_jsx("div", { className: "kui-line-media", children: media }), _jsxs("div", { className: "kui-line-info", children: [code && _jsx("p", { className: "kui-line-code", children: code }), href ? (_jsx(AppLink, { href: href, className: "kui-line-name", children: title })) : (_jsx("p", { className: "kui-line-name", children: title })), description && _jsx("p", { className: "kui-line-desc", children: description }), mark && _jsx("p", { className: "kui-line-mark", children: mark }), notice && (_jsxs("p", { className: "kui-line-notice", "data-tone": notice.tone, children: [_jsx(StatusIcon, { kind: notice.tone, size: 14 }), _jsx("span", { children: notice.text })] })), error && (_jsxs("div", { role: "alert", className: "kui-line-error", children: [_jsx("p", { className: "kui-line-error-title", children: error.title }), error.text && _jsx("p", { className: "kui-line-desc", children: error.text }), error.onRetry && (_jsx(Button, { size: "sm", variant: "outline", onPress: error.onRetry, children: copy.retry }))] })), c?.failed && (_jsx("p", { role: "alert", className: "kui-line-error-title", children: copy.removeFailed }))] }), _jsxs("div", { className: "kui-line-side", children: [quantity && _jsx("div", { className: "kui-line-qty", children: quantity }), _jsx("p", { "aria-live": "polite", className: "kui-line-adjusted", children: adjusted }), amount !== undefined && (_jsxs("p", { className: "kui-line-amount", children: [_jsxs("span", { className: "kui-sr-only", children: [copy.amount, " "] }), amount] })), c && (_jsx("span", { className: "kui-line-remove", "data-print-hide": "", children: _jsx(Button, { variant: "ghost", "data-line-remove": c.line.id, "aria-label": copy.removeLabel(c.line.name), startIcon: _jsx(Trash2, {}), isDisabled: !ready, "aria-disabled": c.isBusy ? "true" : undefined, onPress: () => {
                                if (!c.isBusy)
                                    c.remove();
                            }, children: copy.remove }) }))] })] }));
}
