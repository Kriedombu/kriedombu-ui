"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 73 정도 막대 — 대런 웹 meter-bar.tsx. react-aria는 role="meter progressbar" 두 낱말을 주는데 axe가 역할 없음으로 보고
// aria-valuenow를 걸어 role 하나만 남긴다
import { Label, Meter as HeroMeter } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
export function Meter({ label, value, maxValue = 100, valueLabel, tone = "default", hideLabel = false, ...rest }) {
    if (process.env.NODE_ENV !== "production" &&
        tone !== "default" &&
        !valueLabel)
        console.warn("Meter: tone을 주면 valueLabel로 뜻을 함께 적으십시오.");
    return (_jsxs(HeroMeter, { ...domProps(rest), "data-slot": "meter", "data-tone": tone, className: "kui-progress kui-meter", value: value, maxValue: maxValue, valueLabel: valueLabel, render: (p) => (_jsx("div", { ...p, role: "meter", "aria-valuenow": p["aria-valuenow"] })), children: [_jsx(Label, { className: hideLabel ? "kui-sr-only" : "kui-progress-label", children: label }), _jsx(HeroMeter.Output, { className: "kui-progress-value" }), _jsx(HeroMeter.Track, { className: "kui-progress-track", children: _jsx(HeroMeter.Fill, { className: "kui-progress-fill" }) })] }));
}
