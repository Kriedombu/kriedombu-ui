"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button as HeroButton } from "@heroui/react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { buttonAttrs } from "./attrs.js";
import { BusyDot } from "./BusyMark.js";
import { useGroupItem } from "./group.js";
/** 그림만 있는 네모 단추 — 풍선이 늘 이름을 보인다(규칙 3) */
export function IconButton({ label, icon, variant = "outline", tooltip = true, tooltipPlacement, isPending: ownPending, pendingLabel, isDisabled: ownDisabled, onPress, size, tone, type, slot, autoFocus, ref, ...rest }) {
    const copy = useCopy();
    const { isPending, isDisabled } = useGroupItem({
        isPending: ownPending,
        isDisabled: ownDisabled,
    });
    const name = isPending
        ? copy.iconButton.pendingName(label, pendingLabel ?? copy.button.pending)
        : label;
    const button = (_jsxs(HeroButton, { ...domProps(rest), "data-slot": rest["data-slot"] ?? "icon-button", ...buttonAttrs({ variant, tone, size, isIconOnly: true }), ref: ref, className: "kui-button", "aria-label": name, type: type, slot: slot, autoFocus: autoFocus, isDisabled: isDisabled, isPending: isPending, onPress: onPress, children: [_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: icon }), isPending && _jsx(BusyDot, {})] }));
    if (!tooltip)
        return button;
    return (_jsx(Tooltip, { content: label, describes: false, placement: tooltipPlacement, isDisabled: isDisabled, children: button }));
}
