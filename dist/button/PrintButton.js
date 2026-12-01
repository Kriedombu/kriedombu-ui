"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Printer } from "lucide-react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Button } from "./Button.js";
/** 브라우저 인쇄 — 인쇄에서 빠지는 것은 styles/button.css의 인쇄 규칙 */
export function PrintButton({ label, onPress, ...rest }) {
    const copy = useCopy();
    return (_jsx(Button, { ...domProps(rest), "data-slot": "print-button", variant: "outline", startIcon: _jsx(Printer, { size: 16 }), onPress: () => (onPress ? onPress() : window.print()), children: label ?? copy.print.label }));
}
