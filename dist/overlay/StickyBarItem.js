"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 60 막대 목록의 한 줄 — 되살림-A 60r. 이름은 한 줄 말줄임(잘렸을 때만 풍선 — 05 30-1)
import { Minus, Plus } from "lucide-react";
import { createContext, useContext, useRef } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { Button } from "../button/Button.js";
import { IconButton } from "../button/IconButton.js";
import { useCut } from "../choice/use-cut.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { Tooltip } from "./Tooltip.js";
/** 제거하기 전 — 막대가 다음 초점을 기억한다. 두 번 누름이면 false */
export const WillRemove = createContext(() => true);
function ItemName({ name, href }) {
    const [ref, isCut] = useCut(name);
    return (_jsx(Tooltip, { content: name, describes: false, isDisabled: !isCut, opensOnTouch: !href, children: href ? (_jsx(AppLink, { ref: ref, href: href, "data-slot": "sticky-bar-name", className: "kui-sticky-name", children: name })) : (_jsx("span", { ref: ref, "data-slot": "sticky-bar-name", className: "kui-sticky-name", tabIndex: isCut ? 0 : undefined, children: name })) }));
}
/** −/+ — 막힌 것도 초점을 받아 까닭이 읽힌다 */
function Nudge({ slot, label, icon, lock, onPress, }) {
    const copy = useCopy();
    return (_jsx(IconButton, { "data-slot": slot, "data-locked": lock ? "" : undefined, tooltip: false, label: lock ? copy.stickyBar.locked(label, lock) : label, icon: icon, "aria-disabled": lock ? true : undefined, onPress: lock ? undefined : onPress }));
}
export function StickyBarItem({ name, href, note, amount, quantity, onLess, onMore, lessLock, moreLock, onRemove, ...rest }) {
    const copy = useCopy();
    const willRemove = useContext(WillRemove);
    const li = useRef(null);
    return (_jsxs("li", { ...domProps(rest, "sticky-bar-item"), ref: li, className: "kui-sticky-item", children: [_jsx(ItemName, { name: name, href: href }), note && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-sticky-note", children: note })] })), amount !== undefined && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-sticky-amount", children: amount })] })), (onLess || onMore || quantity !== undefined) && (_jsxs("span", { className: "kui-sticky-nudge", children: [onLess && (_jsx(Nudge, { slot: "sticky-bar-less", label: copy.stickyBar.less(name), icon: _jsx(Minus, {}), lock: lessLock, onPress: onLess })), quantity !== undefined && (_jsx("span", { className: "kui-sticky-quantity", children: quantity })), onMore && (_jsx(Nudge, { slot: "sticky-bar-more", label: copy.stickyBar.more(name), icon: _jsx(Plus, {}), lock: moreLock, onPress: onMore }))] })), onRemove && (_jsx(Button, { variant: "ghost", size: "xs", "data-slot": "sticky-bar-remove", "aria-label": copy.stickyBar.removeNamed(name), onPress: () => {
                    if (willRemove(li.current))
                        onRemove();
                }, children: copy.stickyBar.remove }))] }));
}
