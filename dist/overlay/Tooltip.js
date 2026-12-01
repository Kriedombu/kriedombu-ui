"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 풍선(명세 63) — react-aria Tooltip에 상태 문맥을 직접 준다(대런 어드민 shell/side-panel.tsx useRailTip). 감싼 요소에 겹을 더하지 않는다
// 하나가 열릴 때 앞의 것은 애니메이션 없이 바로 치운다
import { cloneElement, useCallback, useEffect, useId, useRef, useState, } from "react";
import { Tooltip as AriaTooltip, TooltipTriggerStateContext, } from "react-aria-components";
import { useScopeAttrs } from "../core/scope.js";
let active = null;
/** 풍선으로 옮겨 가는 사이(위아래 틈) 닫지 않고 기다리는 때(ms) — WCAG 1.4.13 */
const GRACE_MS = 100;
export function Tooltip({ content, children, placement = "top", offset = 3, delay = 200, describes = true, isDisabled = false, opensOnTouch = false, }) {
    const id = useId();
    const scope = useScopeAttrs();
    const anchor = useRef(null);
    const trigger = useRef(null);
    const timer = useRef(null);
    const [isOpen, setOpen] = useState(false);
    const [skip, setSkip] = useState(false);
    const self = useRef(() => { });
    const stop = useCallback(() => {
        if (timer.current)
            clearTimeout(timer.current);
        timer.current = null;
    }, []);
    const open = useCallback(() => {
        stop();
        if (!anchor.current?.firstElementChild)
            return;
        trigger.current = anchor.current.firstElementChild;
        if (active && active !== self.current)
            active();
        active = self.current;
        setSkip(false);
        setOpen(true);
    }, [stop]);
    const close = useCallback(() => {
        stop();
        setOpen(false);
    }, [stop]);
    const leave = useCallback(() => {
        stop();
        timer.current = setTimeout(close, GRACE_MS);
    }, [stop, close]);
    useEffect(() => {
        const me = () => {
            stop();
            setSkip(true);
            setOpen(false);
        };
        self.current = me;
        return () => {
            if (active === me)
                active = null;
            stop();
        };
    }, [stop]);
    const shown = isOpen && !isDisabled;
    // Esc는 풍선만 닫는다 — 아래 창으로 넘기지 않는다. 마우스로 열려 초점이 다른 곳에 있어도 닫힌다(WCAG 1.4.13)
    useEffect(() => {
        if (!shown)
            return;
        const onKey = (e) => {
            if (e.key !== "Escape")
                return;
            e.stopPropagation();
            close();
        };
        document.addEventListener("keydown", onKey, true);
        return () => document.removeEventListener("keydown", onKey, true);
    }, [shown, close]);
    const child = describes && shown
        ? cloneElement(children, {
            "aria-describedby": [children.props["aria-describedby"], id]
                .filter(Boolean)
                .join(" "),
        })
        : children;
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: anchor, className: "kui-tip-anchor", onPointerOver: (e) => {
                    if (e.pointerType === "touch" || isDisabled)
                        return;
                    stop();
                    if (isOpen)
                        return;
                    if (delay <= 0)
                        open();
                    else
                        timer.current = setTimeout(open, delay);
                }, onPointerOut: (e) => {
                    if (e.relatedTarget instanceof Node &&
                        e.currentTarget.contains(e.relatedTarget))
                        return;
                    // 풍선 위로 옮기면 닫지 않는다 — 풍선의 올림이 기다림을 멈춘다
                    leave();
                }, onPointerDown: (e) => {
                    if (opensOnTouch && e.pointerType === "touch")
                        open();
                    else
                        close();
                }, onFocus: (e) => {
                    if (isDisabled || !e.target.matches(":focus-visible"))
                        return;
                    const el = e.target;
                    // 초점이 가며 스크롤되면 열린 풍선이 닫힌다 — 두 번째 그림 틀에서 연다
                    requestAnimationFrame(() => requestAnimationFrame(() => {
                        if (document.activeElement === el)
                            open();
                    }));
                }, onBlur: close, children: child }), shown && (_jsx(TooltipTriggerStateContext.Provider, { value: {
                    isOpen: shown,
                    open,
                    // 스크롤(true)은 바로, 풍선에서 나간 것은 잠깐 기다린다
                    close: (now) => (now ? close() : leave()),
                    shouldSkipAnimation: skip,
                }, children: _jsx(AriaTooltip, { ...scope, id, "data-slot": "tooltip", className: "tooltip kui-tooltip", triggerRef: trigger, placement: placement, offset: offset, children: content }) }))] }));
}
