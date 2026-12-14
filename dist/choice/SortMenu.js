"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { ArrowUpDown } from "lucide-react";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Menu } from "../overlay/Menu.js";
import { useControlled } from "./use-controlled.js";
/** 정렬(명세 31) — 원본 대런 어드민 toolbar.tsx SortMenu. 버튼 글은 지금 값, 너비는 글 길이(2D) */
export function SortMenu({ options, value, defaultValue = "", onChange, label, isDisabled, ...rest }) {
    const copy = useCopy();
    const [picked, setPicked] = useControlled(value, defaultValue, onChange);
    const current = options.find((o) => o.value === picked);
    const name = label ?? copy.sort.label;
    return (_jsx(Menu, { label: name, placement: "bottom end", trigger: _jsxs(Button, { ...domProps(rest, "sort-menu"), variant: "outline", startIcon: _jsx(ArrowUpDown, {}), isDisabled: isDisabled, children: [current?.label ?? name, _jsxs("span", { className: "kui-sr-only", children: [" \u2014 ", copy.sort.change] })] }), sections: [
            {
                id: "sort",
                selectionMode: "single",
                items: options.map((o) => ({
                    id: o.value,
                    label: o.label,
                    isDisabled: o.isDisabled,
                    isSelected: o.value === picked,
                })),
            },
        ], onAction: setPicked }));
}
