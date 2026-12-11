"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 72 진행 막대 · 오래 걸리는 일의 진행 글
import { Label, ProgressBar as HeroProgressBar } from "@heroui/react";
import { useState } from "react";
import { BusyDot } from "../button/BusyMark.js";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { withoutRole } from "./bar-role.js";
export function ProgressBar({ value, maxValue = 100, label, valueText, hideLabel = false, size = "md", ...rest }) {
    return (_jsx(HeroProgressBar, { ...domProps(rest, "progress-bar"), "data-size": size, "data-label": hideLabel ? "hidden" : undefined, className: "kui-progress", value: value, maxValue: maxValue, valueLabel: valueText, isIndeterminate: value === undefined, 
        // 역할 · 값은 막대(Track)에 — 이름표가 역할 안이면 NVDA가 읽지 않는다(결정 174 C7 · bar-role.ts)
        render: (p) => _jsx("div", { ...withoutRole(p) }), "data-indeterminate": value === undefined || undefined, children: ({ valueText: said }) => (_jsxs(_Fragment, { children: [_jsx(Label, { className: hideLabel ? "kui-sr-only" : "kui-progress-label", children: label }), !hideLabel && value !== undefined && (
                // 값 글은 막대가 읽는다 — 두 번 듣지 않게
                _jsx(HeroProgressBar.Output, { "aria-hidden": "true", className: "kui-progress-value" })), _jsx(HeroProgressBar.Track, { role: "progressbar", "aria-label": label, ...(value === undefined
                        ? {}
                        : {
                            "aria-valuemin": 0,
                            "aria-valuemax": maxValue,
                            "aria-valuenow": Math.min(Math.max(value, 0), maxValue),
                            "aria-valuetext": said,
                        }), className: "kui-progress-track", children: _jsx(HeroProgressBar.Fill, { className: "kui-progress-fill" }) })] })) }));
}
export function BusyNote({ title, note, elapsed, onAbort, spinnerPlacement, ...rest }) {
    const copy = useCopy().busyNote;
    const [isAborting, setAborting] = useState(false);
    return (_jsxs("div", { ...domProps(rest, "busy-note"), className: "kui-busy-note", children: [_jsxs("div", { role: "status", "aria-atomic": "false", className: "kui-busy-note-text", children: [_jsxs("p", { className: "kui-busy-note-title", children: [_jsx(BusyDot, {}), _jsx("span", { children: title })] }), (note || elapsed !== undefined) && (_jsxs("p", { className: "kui-busy-note-note", children: [note && _jsx("span", { children: note }), elapsed !== undefined && (_jsxs("span", { "aria-hidden": "true", className: "kui-busy-note-time", children: [note && " · ", copy.elapsed(elapsed)] }))] }))] }), onAbort && (_jsx(Button, { variant: "outline", isPending: isAborting, pendingLabel: copy.aborting, showPendingLabel: true, spinnerPlacement: spinnerPlacement, onPress: () => {
                    setAborting(true);
                    onAbort();
                }, children: copy.abort }))] }));
}
