"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 58 드로어(왼 · 오른 · 위) · 59 bottom sheet의 공통 — HeroUI Drawer. 링크를 누르거나 폼을 보내면 닫힌다(대런 웹 kit/filter-drawer.tsx · site/site-nav.tsx)
import { Drawer as HeroDrawer } from "@heroui/react";
import { cloneElement, isValidElement, useEffect, useEffectEvent, useRef, } from "react";
import { ButtonGroup } from "../button/ButtonGroup.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
import { CountBadge, CountBadgeAnchor } from "../status/CountBadge.js";
import { DialogBody, DialogLife, DialogX, OverlayTrigger, } from "./dialog-parts.js";
import { useOverlay } from "./use-overlay.js";
import { observeSize } from "../core/observe-size.js";
/** 여는 버튼에 걸린 수 — 글 버튼은 글 뒤에, 아이콘 버튼은 겹쳐서 */
function Counted({ trigger, count }) {
    const copy = useCopy();
    const el = trigger;
    if (el.props.label !== undefined)
        return (_jsx(CountBadgeAnchor, { count: count, label: copy.drawer.applied, children: trigger }));
    return cloneElement(el, {
        endIcon: _jsx(CountBadge, { count: count }),
        children: (_jsxs(_Fragment, { children: [el.props.children, _jsx("span", { className: "kui-sr-only", children: copy.drawer.applied(count) })] })),
    });
}
/** 감춰진 트리거의 너비에서 쓰는 메뉴 — 첫 메뉴 링크(05 50-7) */
const firstNavLink = () => [...document.querySelectorAll("nav a[href]")].find((a) => a.checkVisibility?.() !== false && !a.closest(".kui-backdrop")) ?? null;
export function Sheet({ slot, placement, size, hasHandle = false, trigger, isOpen, defaultOpen = false, onOpenChange, title, children, footer, closeOnLink = true, closeLabel, count = 0, returnFocus, ...rest }) {
    const copy = useCopy();
    const scope = useScopeAttrs();
    const overlay = useOverlay({
        trigger,
        isOpen,
        // 처음 그림 뒤 트리거가 보일 때만 연다 — 너비마다 다른 드로어가 있을 때 숨긴 쪽이 열리지 않게
        defaultOpen: trigger ? false : defaultOpen,
        onOpenChange,
        // 연 요소 → returnFocus → 첫 메뉴 링크(감춰진 트리거의 너비에서 쓰는 메뉴)
        returnFocus,
        fallback: firstNavLink,
    });
    const { open, anchor } = overlay;
    const isShown = () => anchor.current?.querySelector("button, a")?.checkVisibility?.() !== false;
    const openFirst = useEffectEvent(() => {
        if (defaultOpen && trigger && isShown())
            overlay.request(true);
    });
    const didFirst = useRef(false);
    useEffect(() => {
        if (didFirst.current)
            return;
        didFirst.current = true;
        openFirst();
    }, []);
    // 연 채 너비가 넓어져 트리거가 사라지면 닫는다
    const onResize = useEffectEvent(() => {
        if (trigger && !isShown())
            overlay.close();
    });
    useEffect(() => {
        if (!open)
            return;
        const stop = observeSize(document.documentElement, () => onResize());
        window.addEventListener("resize", onResize);
        return () => {
            stop();
            window.removeEventListener("resize", onResize);
        };
    }, [open]);
    // 이동과 제출이 나간 다음에 닫는다 — 먼저 걷으면 문서에서 빠진 링크 · 폼은 나가지 않는다
    const closeSoon = () => {
        if (closeOnLink)
            setTimeout(overlay.close, 0);
    };
    return (_jsx(OverlayTrigger, { trigger: trigger && isValidElement(trigger) && count > 0 ? (_jsx(Counted, { trigger: trigger, count: count })) : (trigger), anchor: anchor, isOpen: open, onOpenChange: overlay.request, children: _jsx(HeroDrawer.Backdrop, { ...scope, ...(!trigger && { isOpen: open, onOpenChange: overlay.request }), className: "kui-backdrop", children: _jsx(HeroDrawer.Content, { placement: placement, className: "kui-sheet-content", children: _jsx(HeroDrawer.Dialog, { ...domProps(rest), "data-size": size, "data-place": placement, "aria-label": title, className: "kui-sheet", children: _jsxs("div", { "data-slot": slot, className: "kui-sheet-in", children: [_jsx(DialogLife, { onElement: overlay.setDialog }), hasHandle && _jsx(HeroDrawer.Handle, { className: "kui-sheet-handle" }), _jsx(DialogX, { label: closeLabel ?? copy.drawer.close(title) }), _jsx(HeroDrawer.Header, { className: "kui-dialog-header", "data-close": "", children: _jsx(HeroDrawer.Heading, { className: "kui-dialog-title", children: title }) }), _jsxs("div", { className: "kui-sheet-links", onClick: (e) => {
                                    if (e.target.closest("a[href]"))
                                        closeSoon();
                                }, onSubmit: closeSoon, children: [_jsx(DialogBody, { slot: "drawer-body", className: "kui-dialog-body kui-sheet-body", children: children }), footer && (_jsx(HeroDrawer.Footer, { className: "kui-dialog-footer", children: _jsx(ButtonGroup, { children: footer }) }))] })] }) }) }) }) }));
}
