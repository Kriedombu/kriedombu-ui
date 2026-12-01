"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Popover as HeroPopover } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
/** 말풍선 판 — 짧은 풀이(명세 62). 제목이 없으면 aria-label을 준다 */
export function Popover({ trigger, title, children, placement = "bottom", isOpen, defaultOpen, onOpenChange, ...rest }) {
    const scope = useScopeAttrs();
    return (_jsxs(HeroPopover, { isOpen: isOpen, defaultOpen: defaultOpen, onOpenChange: onOpenChange, children: [trigger, _jsx(HeroPopover.Content, { ...scope, "data-slot": "popover-panel", placement: placement, className: "kui-popover", children: _jsxs(HeroPopover.Dialog, { ...domProps(rest), "data-slot": "popover", className: "kui-popover-dialog", children: [title && (_jsx(HeroPopover.Heading, { className: "kui-popover-title", children: title })), _jsx("div", { className: "kui-popover-body", children: children })] }) })] }));
}
