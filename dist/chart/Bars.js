"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 97 막대 — 인라인 SVG, 너비를 측정해 픽셀로 그린다(새 의존성 없음). 대런 어드민 charts/svg.tsx:234-376 · 복원-D:181-183
// 가로 그리드만 점선 3 3(0은 실선) · 위만 둥근 막대 5 · 막대 너비는 카테고리 너비의 0.6(최대 28) · 라벨은 뒤에서부터 솎음 · 고르면 밴드 + 나머지 0.4
import { useId, useRef } from "react";
import { domProps } from "../core/dom-props.js";
import { barPath, cleanValue, comma, niceTicks, textWidth, } from "./chart-math.js";
import { ChartData, ChartTip, TONE_FILL, useChartFrame, } from "./ChartFrame.js";
import { useActive, useBox, useEnter } from "./use-chart.js";
export const CHART_H = 224;
const BAR_IN = [
    { transform: "scaleY(0)" },
    { transform: "scaleY(1)" },
];
export function Bars({ data, name, format = comma, axis = format, isInteger = false, activeIndex, onActiveChange, height = CHART_H, ...rest }) {
    const frame = useChartFrame("Bars");
    const wrap = useRef(null);
    const bars = useRef(null);
    const titleId = useId();
    const { w: width, fs, family } = useBox(wrap);
    const n = data.length;
    const a = useActive(n, activeIndex, onActiveChange);
    useEnter(bars, BAR_IN, width > 0 && n > 0);
    if (!n)
        return _jsx(_Fragment, { children: frame.empty ?? null });
    const values = data.map((d) => cleanValue(d.value, "Bars"));
    const ticks = niceTicks(Math.max(...values), 4, isInteger);
    const top = ticks[ticks.length - 1];
    const tw = (s) => textWidth(s, fs, family);
    const T = fs;
    const B = fs * 2;
    const L = Math.max(28, 
    // 엔진마다 SVG 글이 측정한 너비보다 조금 넓다(파이어폭스 ~1px) — 5% 더
    Math.ceil(Math.max(...ticks.map((v) => tw(axis(v)))) * 1.05) + 10);
    const R = 4;
    const iw = Math.max(0, width - L - R);
    const ih = Math.max(0, height - T - B);
    const slot = iw / n;
    const bw = Math.min(28, slot * 0.6);
    const y = (v) => T + ih - (v / top) * ih;
    const lw = Math.max(...data.map((d) => tw(d.label))) + 8;
    const every = Math.max(1, Math.ceil(lw / Math.max(1, slot)));
    const act = a.active;
    const cur = act !== null ? data[act] : undefined;
    const at = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const i = Math.floor((e.clientX - r.left - L) / slot);
        return i >= 0 && i < n ? i : null;
    };
    const fill = (d) => TONE_FILL[d.tone ?? "accent"];
    return (_jsxs("div", { ...domProps(rest, "bars"), ref: wrap, className: "kui-chart-plot", style: { height }, children: [width > 0 && (_jsxs("svg", { role: "img", "aria-labelledby": titleId, "aria-describedby": frame.summaryId, width: width, height: height, className: "kui-chart-svg", onPointerMove: (e) => e.pointerType === "mouse" && a.hover(at(e)), onPointerDown: (e) => a.press(at(e)), onPointerLeave: a.leave, ...a.bind, children: [_jsx("title", { id: titleId, children: frame.title }), ticks.map((v) => (_jsxs("g", { "data-tick": v, children: [_jsx("line", { className: "kui-chart-grid", x1: L, x2: width - R, y1: y(v), y2: y(v), strokeDasharray: v === 0 ? undefined : "3 3" }), _jsx("text", { className: "kui-chart-axis", x: L - 8, y: y(v), dy: "0.32em", textAnchor: "end", children: axis(v) })] }, v))), cur && act !== null && (_jsx("rect", { className: "kui-chart-band", x: L + slot * act + 2, y: T, width: Math.max(0, slot - 4), height: ih, rx: 4 })), _jsx("g", { ref: bars, className: "kui-chart-grow", children: data.map((d, i) => values[i] > 0 ? (_jsx("path", { className: "kui-chart-bar", "data-index": i, d: barPath(L + slot * i + (slot - bw) / 2, y(values[i]), bw, (values[i] / top) * ih, 5), fill: fill(d), opacity: act !== null && act !== i ? 0.4 : 1 }, i)) : null) }), data.map((d, i) => {
                        if (i % every !== (n - 1) % every)
                            return null;
                        const half = tw(d.label) / 2;
                        const x = Math.max(half, Math.min(L + slot * i + slot / 2, width - half));
                        return (_jsx("text", { className: "kui-chart-axis", "data-label": i, x: x, y: height - fs / 2, textAnchor: "middle", children: d.label }, i));
                    })] })), cur && act !== null && width > 0 && (_jsx(ChartTip, { x: L + slot * act + slot / 2, y: y(values[act]), width: width, title: cur.range ?? cur.label, rows: [{ color: fill(cur), label: name, value: format(values[act]) }] })), _jsx(ChartData, { rows: data.map((d, i) => ({
                    label: d.range ?? d.label,
                    value: format(values[i]),
                })) }), _jsx("div", { "aria-live": "polite", className: "kui-sr-only", "data-slot": "chart-live", children: cur && act !== null
                    ? `${cur.range ?? cur.label} ${format(values[act])}`
                    : "" })] }));
}
