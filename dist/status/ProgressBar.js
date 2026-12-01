"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 72 진행 막대 · 오래 걸리는 일의 진행 글
import { Label, ProgressBar as HeroProgressBar } from "@heroui/react";
import { useState } from "react";
import { BusyDot } from "../button/BusyMark.js";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function ProgressBar({ value, maxValue = 100, label, valueText, hideLabel = false, size = "md", ...rest }) {
    return (_jsxs(HeroProgressBar, { ...domProps(rest), "data-slot": "progress-bar", "data-size": size, "data-label": hideLabel ? "hidden" : undefined, className: "kui-progress", value: value, maxValue: maxValue, valueLabel: valueText, isIndeterminate: value === undefined, children: [_jsx(Label, { className: hideLabel ? "kui-sr-only" : "kui-progress-label", children: label }), !hideLabel && value !== undefined && (_jsx(HeroProgressBar.Output, { className: "kui-progress-value" })), _jsx(HeroProgressBar.Track, { className: "kui-progress-track", children: _jsx(HeroProgressBar.Fill, { className: "kui-progress-fill" }) })] }));
}
export function BusyNote({ title, note, elapsed, onAbort, spinnerPlacement, ...rest }) {
    const copy = useCopy().busyNote;
    const [isAborting, setAborting] = useState(false);
    return (_jsxs("div", { ...domProps(rest), "data-slot": "busy-note", className: "kui-busy-note", children: [_jsxs("div", { role: "status", "aria-atomic": "false", className: "kui-busy-note-text", children: [_jsxs("p", { className: "kui-busy-note-title", children: [_jsx(BusyDot, {}), _jsx("span", { children: title })] }), (note || elapsed !== undefined) && (_jsxs("p", { className: "kui-busy-note-note", children: [note && _jsx("span", { children: note }), elapsed !== undefined && (_jsxs("span", { "aria-hidden": "true", className: "kui-busy-note-time", children: [note && " · ", copy.elapsed(elapsed)] }))] }))] }), onAbort && (_jsx(Button, { variant: "outline", isPending: isAborting, pendingLabel: copy.aborting, showPendingLabel: true, spinnerPlacement: spinnerPlacement, onPress: () => {
                    setAborting(true);
                    onAbort();
                }, children: copy.abort }))] }));
}
