"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 73 미터 — 대런 웹 meter-bar.tsx. react-aria는 role="meter progressbar" 두 낱말을 주는데 axe가 역할 없음으로 보고
// role 하나만 남긴다. 역할 · 값은 바(Track)에 — 라벨이 역할 안이면 NVDA가 읽지 않는다(bar-role.ts)
import { Label, Meter as HeroMeter } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
import { withoutRole } from "./bar-role.js";
export function Meter({ label, value, maxValue = 100, valueLabel, tone = "default", hideLabel = false, size = "md", layout = "stack", ...rest }) {
    if (process.env.NODE_ENV !== "production" &&
        tone !== "default" &&
        !valueLabel)
        console.warn("Meter: tone을 주면 valueLabel로 뜻을 함께 적으십시오.");
    return (_jsx(HeroMeter, { ...domProps(rest, "meter"), "data-tone": tone, "data-size": size, "data-layout": layout, className: "kui-progress kui-meter", value: value, maxValue: maxValue, valueLabel: valueLabel, render: (p) => _jsx("div", { ...withoutRole(p) }), children: ({ valueText }) => (_jsxs(_Fragment, { children: [_jsx(Label, { className: hideLabel ? "kui-sr-only" : "kui-progress-label", children: label }), _jsx(HeroMeter.Output, { "aria-hidden": "true", className: "kui-progress-value" }), _jsx(HeroMeter.Track, { role: "meter", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": maxValue, "aria-valuenow": Math.min(Math.max(value, 0), maxValue), "aria-valuetext": valueText, className: "kui-progress-track", children: _jsx(HeroMeter.Fill, { className: "kui-progress-fill" }) })] })) }));
}
