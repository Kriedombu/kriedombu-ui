"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Popover as HeroPopover } from "@heroui/react";
import { useContext, useEffect, useRef, useState, } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";
import { domProps } from "../core/dom-props.js";
import { observeSize } from "../core/observe-size.js";
import { useScopeAttrs } from "../core/scope.js";
import { PopoverDialogScope } from "./popover-dialog-scope.js";
/**
 * 비모달 팝오버의 바깥 누름 닫기 — react-aria는 비모달에서 바깥 누름 닫기를 끈다(isDismissable false).
 * 누름이 끝나기 전(pointerdown)에 닫아, 다른 대상의 누름(pointerup)이 연 것을 뒤에서 닫지 않게 한다.
 * 연 버튼(aria-controls = 이 다이얼로그) · 다른 팝오버(중첩 메뉴 · 목록 — data-trigger) 안의 누름은 세지 않는다
 */
function CloseOnOutsidePress({ pressingTrigger, }) {
    const state = useContext(OverlayTriggerStateContext);
    const ref = useRef(null);
    const isOpen = state?.isOpen ?? false;
    useEffect(() => {
        if (!isOpen)
            return;
        const dialog = ref.current?.closest('[role="dialog"]');
        if (!dialog)
            return;
        const onDown = (e) => {
            const t = e.target;
            if (!(t instanceof Element) || dialog.contains(t))
                return;
            if (t.closest("[data-trigger]"))
                return;
            if (dialog.id &&
                t.closest(`[aria-controls="${CSS.escape(dialog.id)}"]`)) {
                // 연 버튼 — 닫고(누름이 끝날 때까지 다시 열림을 받지 않음)
                pressingTrigger.current = true;
                const done = () => setTimeout(() => {
                    pressingTrigger.current = false;
                });
                document.addEventListener("click", done, { capture: true, once: true });
                document.addEventListener("pointercancel", done, {
                    capture: true,
                    once: true,
                });
                state?.close();
                return;
            }
            state?.close();
        };
        document.addEventListener("pointerdown", onDown, true);
        return () => document.removeEventListener("pointerdown", onDown, true);
    }, [isOpen, state, pressingTrigger]);
    return _jsx("span", { ref: ref, hidden: true });
}
/** 몸통 — 칸이 react-aria가 준 높이(max-height)를 넘으면 몸통만 스크롤하고 제목은 남는다(Polaris Popover 「안쪽 스크롤은 section으로」).
 *  넘치는 동안만 Tab이 선다 — 키로 스크롤(axe scrollable-region-focusable · WCAG 2.1.1 · SplitPane 칸과 같은 식) */
function PopoverBody({ children }) {
    const ref = useRef(null);
    const [over, setOver] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const measure = () => setOver(el.scrollHeight > el.clientHeight + 1);
        measure();
        return observeSize([el, ...el.children], measure);
    }, []);
    return (_jsx("div", { ref: ref, className: "kui-popover-body", "data-slot": "popover-body", tabIndex: over ? 0 : undefined, children: children }));
}
/** popover 패널 — 짧은 설명 · 도면 · 지도 위 대상 하나의 제어 카드(isNonModal)(명세 62). 제목이 없으면 aria-label을 준다 */
export function Popover({ trigger, title, children, placement = "bottom", isOpen, defaultOpen, onOpenChange, isNonModal = false, ...rest }) {
    const scope = useScopeAttrs();
    // 비모달은 열림을 여기서 쥔다 — 연 버튼을 누르는 동안의 다시 열림을 거른다(CloseOnOutsidePress)
    const pressingTrigger = useRef(false);
    const [inner, setInner] = useState(defaultOpen ?? false);
    const open = isNonModal ? (isOpen ?? inner) : isOpen;
    const change = isNonModal
        ? (v) => {
            if (v && pressingTrigger.current)
                return;
            setInner(v);
            onOpenChange?.(v);
        }
        : onOpenChange;
    return (_jsxs(HeroPopover, { isOpen: open, defaultOpen: isNonModal ? undefined : defaultOpen, onOpenChange: change, children: [trigger, _jsx(PopoverDialogScope, { children: _jsx(HeroPopover.Content, { ...scope, "data-slot": "popover-panel", placement: placement, isNonModal: isNonModal || undefined, className: "kui-popover", children: _jsxs(HeroPopover.Dialog, { ...domProps(rest, "popover"), className: "kui-popover-dialog", children: [title && (_jsx(HeroPopover.Heading, { className: "kui-popover-title", children: title })), _jsx(PopoverBody, { children: children }), isNonModal && (_jsx(CloseOnOutsidePress, { pressingTrigger: pressingTrigger }))] }) }) })] }));
}
