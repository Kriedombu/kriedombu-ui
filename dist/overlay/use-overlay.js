"use client";
// 화면을 덮는 다이얼로그(56-59)의 공통 — 열림 값 · 연 위치 기억 · 닫힌 뒤 포커스 · 뒤로 가기 · <html data-kui-overlay>(명세 50 공통 가)
import { useCallback, useEffect, useEffectEvent, useRef, useState, } from "react";
import { lockLeave } from "../behavior/leave-guard-store.js";
import { giveFocusBack } from "../behavior/refocus.js";
let count = 0;
/** 열린 다이얼로그가 있는 동안 <html data-kui-overlay> — 겹치면 세고, 마지막이 닫히면 속성째 지운다(05 버튼 10) */
export function useOverlayMark() {
    useEffect(() => {
        count++;
        document.documentElement.setAttribute("data-kui-overlay", "");
        return () => {
            if (!--count)
                document.documentElement.removeAttribute("data-kui-overlay");
        };
    }, []);
}
const TRIGGER = "button:not([hidden]), a[href], [tabindex]";
const usable = (el) => Boolean(el?.isConnected && el.checkVisibility?.() !== false);
export function useOverlay({ trigger, isOpen, defaultOpen = false, onOpenChange, returnFocus, isLocked = false, onCloseRequest, opener: ownOpener, isRefocusOff, fallback, }) {
    const [inner, setInner] = useState(defaultOpen);
    const open = isOpen ?? inner;
    const anchor = useRef(null);
    const dialog = useRef(null);
    const setDialog = useCallback((el) => {
        dialog.current = el;
    }, []);
    // 열 때 포커스가 있던 위치 — 그리는 중에 기억한다. effect에서는 이미 다이얼로그 안에 포커스가 있다(대런 웹 confirm.tsx:88-98).
    // 버튼 없이 여는 다이얼로그의 연 위치이고, react-aria(FocusScope)가 닫힐 때 돌려주는 위치이기도 하다
    const [seen, setSeen] = useState(false);
    const [remembered, setRemembered] = useState(null);
    if (seen !== open) {
        setSeen(open);
        if (open && typeof document !== "undefined") {
            const a = document.activeElement;
            setRemembered(a instanceof HTMLElement && a !== document.body ? a : null);
        }
    }
    const apply = (v) => {
        if (isOpen === undefined)
            setInner(v);
        onOpenChange?.(v);
    };
    /** 막힘 · 안내를 거치지 않고 닫는다 */
    const close = () => apply(false);
    const request = (v) => {
        if (v)
            return apply(true);
        if (isLocked || onCloseRequest?.())
            return;
        apply(false);
    };
    const restore = useEffectEvent((el, isUnmount) => {
        if (isRefocusOff?.())
            return;
        const own = ownOpener?.() ?? null;
        const opened = trigger
            ? anchor.current?.querySelector(TRIGGER)
            : remembered;
        const opener = own ?? opened ?? null;
        // 다이얼로그가 문서에서 빠진 뒤 연 위치 → returnFocus → 본문. 그사이 옮긴 포커스는 빼앗지 않는다(05 56)
        const go = () => giveFocusBack({
            overlay: el,
            target: () => usable(opener) ? opener : (returnFocus?.current ?? fallback?.()),
            restored: remembered,
            watch: opener,
        });
        if (!isUnmount)
            return go();
        // 다이얼로그째 없어진 때(앱이 조건부로 그림) — 개발 모드의 두 번 붙이기는 다이얼로그가 그대로 있다
        setTimeout(() => {
            if (!el?.isConnected)
                go();
        }, 0);
    });
    const wasOpen = useRef(false);
    useEffect(() => {
        if (wasOpen.current && !open)
            restore(dialog.current, false);
        wasOpen.current = open;
    }, [open]);
    useEffect(() => () => {
        if (wasOpen.current)
            restore(dialog.current, true);
    }, []);
    useEffect(() => {
        if (open && isLocked)
            return lockLeave();
    }, [open, isLocked]);
    // 뒤로 가기로 화면이 옮겨지면 다이얼로그도 닫는다(05 50-6) — 같은 화면의 기록 항목은 세지 않는다
    const onLeft = useEffectEvent(() => {
        if (!isLocked)
            close();
    });
    useEffect(() => {
        if (!open)
            return;
        const at = location.pathname + location.search;
        const onPop = () => {
            if (location.pathname + location.search !== at)
                onLeft();
        };
        window.addEventListener("popstate", onPop);
        return () => window.removeEventListener("popstate", onPop);
    }, [open]);
    return { open, close, request, anchor, setDialog };
}
