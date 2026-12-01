"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 창(56-59)이 함께 쓰는 조각
import { CloseButton } from "@heroui/react";
import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, } from "react";
import { DialogTrigger } from "react-aria-components";
import { clearAnnouncer } from "react-aria/private/live-announcer/LiveAnnouncer";
import { Alert, AlertActions } from "../notice/Alert.js";
import { useOverlayMark } from "./use-overlay.js";
export function DialogAlert({ error }) {
    if (!error)
        return null;
    return (_jsx(Alert, { tone: "danger", live: "alert", title: error.title, description: error.detail, children: error.action && _jsx(AlertActions, { children: error.action }) }));
}
/**
 * 창이 떠 있는 동안 — <html data-kui-overlay>와 창 요소.
 * 사라질 때 react-aria 알림 영역을 비운다: 닫힌 창의 단추를 가리키던 「진행 중」 알림(이름 없는 role=img)이 남지 않게(50 공통 나)
 */
export function DialogLife({ onElement, }) {
    const ref = useRef(null);
    useOverlayMark();
    useLayoutEffect(() => {
        onElement(ref.current?.closest('[role="dialog"], [role="alertdialog"]') ?? null);
    }, [onElement]);
    useEffect(() => () => clearAnnouncer("assertive"), []);
    return _jsx("span", { ref: ref, hidden: true });
}
/** × — 28 정사각. 닫는 것은 창의 문맥(slot="close")이 한다 */
export function DialogX({ label, isDisabled, }) {
    return (_jsx(CloseButton, { slot: "close", "data-slot": "dialog-close", "aria-label": label, isDisabled: isDisabled, className: "kui-dialog-x", children: _jsx(X, { size: 16, "aria-hidden": "true" }) }));
}
/** 여는 단추가 있으면 react-aria 트리거 문맥으로, 없으면 창만 */
export function OverlayTrigger({ trigger, anchor, isOpen, onOpenChange, children, }) {
    if (!trigger)
        return children;
    return (_jsx("span", { ref: anchor, className: "kui-tip-anchor", children: _jsxs(DialogTrigger, { isOpen: isOpen, onOpenChange: onOpenChange, children: [trigger, children] }) }));
}
const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]:not([data-dialog-scroll])';
/** 스크롤되는데 안에 초점 받을 것이 없으면 Tab이 닿게 — 글쇠로 읽을 수 있게 */
export function DialogBody({ className, children, bodyRef, slot = "dialog-body", }) {
    const own = useRef(null);
    const ref = bodyRef ?? own;
    const [isScrollable, setScrollable] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const measure = () => setScrollable(el.scrollHeight > el.clientHeight + 1 && !el.querySelector(FOCUSABLE));
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        for (const c of el.children)
            ro.observe(c);
        return () => ro.disconnect();
    }, [ref, children]);
    return (_jsx("div", { ref: ref, className: className, "data-slot": slot, "data-dialog-scroll": isScrollable ? "" : undefined, tabIndex: isScrollable ? 0 : undefined, children: children }));
}
/** 처리 중에는 잠긴 글 칸과 누름 — 모양은 그대로, 초점도 그대로(05 50-5 · 20-3) */
export function useFieldLock(ref, isLocked) {
    useEffect(() => {
        const el = ref.current;
        if (!el || !isLocked)
            return;
        const texts = [
            ...el.querySelectorAll("input, textarea"),
        ].filter((x) => !x.readOnly);
        for (const x of texts)
            x.readOnly = true;
        const stop = (e) => {
            e.preventDefault();
            e.stopPropagation();
        };
        const onKey = (e) => {
            // 옮겨 다니는 글쇠와 글 칸의 좌우만 둔다(수 칸의 위아래는 값을 바꾼다)
            const text = e.target.matches("input, textarea");
            const keys = ["Tab", "Escape", "Shift"];
            if (text)
                keys.push("ArrowLeft", "ArrowRight");
            if (!keys.includes(e.key))
                stop(e);
        };
        const presses = ["pointerdown", "mousedown", "click", "beforeinput"];
        for (const t of presses)
            el.addEventListener(t, stop, true);
        el.addEventListener("keydown", onKey, true);
        return () => {
            for (const x of texts)
                x.readOnly = false;
            for (const t of presses)
                el.removeEventListener(t, stop, true);
            el.removeEventListener("keydown", onKey, true);
        };
    }, [ref, isLocked]);
}
