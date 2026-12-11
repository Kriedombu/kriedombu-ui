"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ToggleButton as HeroToggle } from "@heroui/react";
import { Heart } from "lucide-react";
import { useState } from "react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { buttonAttrs } from "./attrs.js";
/** 찜 — 보이는 글과 이름은 「찜하기」 그대로, 하트와 aria-pressed로 알린다(05 10-8) */
export function SaveToggle({ isSelected, defaultSelected = false, onChange, itemLabel, isGuest = false, guestNotice, isPending = false, isDisabled, ...rest }) {
    const copy = useCopy();
    const [own, setOwn] = useState(defaultSelected);
    const [asked, setAsked] = useState(false);
    const saved = isSelected ?? own;
    const name = itemLabel && copy.saveToggle.itemName(itemLabel, copy.save.label);
    return (_jsxs("div", { ...domProps(rest, "save-toggle"), className: "kui-save", children: [_jsxs(HeroToggle, { ...buttonAttrs({}), "data-slot": "save-toggle-button", "data-variant": "save", className: "kui-button kui-toggle", "aria-label": name && isPending
                    ? copy.iconButton.pendingName(name, copy.button.pending)
                    : name, "aria-disabled": isPending || undefined, "data-pending": isPending ? "true" : undefined, isSelected: saved, onChange: (next) => {
                    if (isPending)
                        return;
                    if (isGuest) {
                        setAsked(true);
                        return;
                    }
                    setOwn(next);
                    onChange?.(next);
                }, isDisabled: isDisabled, children: [_jsx("span", { className: "kui-button-icon kui-save-heart", "aria-hidden": "true", children: _jsx(Heart, { size: 16, fill: saved ? "currentColor" : "none" }) }), _jsx("span", { className: "kui-label", children: copy.save.label }), isPending && !name && (_jsx("span", { className: "kui-sr-only", children: copy.button.pending }))] }), _jsx("div", { role: "status", className: "kui-save-notice", children: isGuest && asked && guestNotice })] }));
}
