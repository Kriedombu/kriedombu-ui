"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ToggleButton as HeroToggle } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { buttonAttrs } from "./attrs.js";
/** 켜짐과 꺼짐을 가진 단추 — 이름은 켜져도 그대로, 상태는 aria-pressed(APG) */
export function ToggleButton({ isSelected, defaultSelected, onChange, isDisabled, children, startIcon, isIconOnly = false, label, ref, ...rest }) {
    const icon = isIconOnly ? children : startIcon;
    const button = (_jsxs(HeroToggle, { ...domProps(rest), ...(isIconOnly && { "aria-label": label }), "data-slot": "toggle-button", ...buttonAttrs({ isIconOnly }), "data-variant": "toggle", ref: ref, className: "kui-button kui-toggle", isSelected: isSelected, defaultSelected: defaultSelected, onChange: onChange, isDisabled: isDisabled, children: [icon && (_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: icon })), !isIconOnly && _jsx("span", { className: "kui-label", children: children })] }));
    if (!isIconOnly)
        return button;
    return (_jsx(Tooltip, { content: label, describes: false, isDisabled: isDisabled, children: button }));
}
