"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 98 도넛 — 전체 가운데 몫. 범례를 안에 가진다. 대런 어드민 charts/svg.tsx:531-685
// 높이 176 · 바깥 78 · 안 54 · 조각 사이 2(surface) · 가운데 값 20/28 600 + --x · 고르면 그 조각 4 커지고 나머지 0.5
// 모두 0이면 border 고리 + 「전체 0」 · tone 없는 조각은 accent의 밝기 차 + 범례 글(05 40-34)
import { useId, useRef } from "react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { arc, cleanValue, comma } from "./chart-math.js";
import { ChartTip, Legend, TONE_FILL, useChartFrame, } from "./ChartFrame.js";
import { useActive, useBox, useEnter } from "./use-chart.js";
const H = 176;
const RO = 78;
const RI = 54;
const DONUT_IN = [
    { opacity: 0, transform: "rotate(-30deg) scale(.92)" },
    { opacity: 1, transform: "none" },
];
export function DonutChart({ data, legendLabel, totalLabel, format = comma, activeIndex, onActiveChange, ...rest }) {
    const copy = useCopy();
    const frame = useChartFrame("DonutChart");
    const wrap = useRef(null);
    const layer = useRef(null);
    const titleId = useId();
    const { w: width } = useBox(wrap);
    const n = data.length;
    const a = useActive(n, activeIndex, onActiveChange);
    useEnter(layer, DONUT_IN, width > 0 && n > 0);
    if (!n)
        return _jsx(_Fragment, { children: frame.empty ?? null });
    const values = data.map((d) => cleanValue(d.value, "DonutChart"));
    const total = values.reduce((s, v) => s + v, 0);
    const share = (v) => (total ? Math.round((v / total) * 100) : 0);
    // tone 없는 조각 — accent 100%에서 40%까지 고르게(바탕 쪽으로)
    const plain = data.filter((d) => !d.tone).length;
    const colors = data.map((d, i) => {
        if (d.tone)
            return TONE_FILL[d.tone];
        const k = data.slice(0, i).filter((x) => !x.tone).length;
        const p = plain > 1 ? Math.round(100 - (60 * k) / (plain - 1)) : 100;
        return p === 100
            ? "var(--accent)"
            : `color-mix(in oklab, var(--accent) ${p}%, var(--surface))`;
    });
    const cx = width / 2;
    const cy = H / 2;
    const turn = (v) => (total ? (v / total) * Math.PI * 2 : 0);
    const segs = values.map((v, i) => {
        const before = values.slice(0, i).reduce((x, y) => x + y, 0);
        return { a0: turn(before), a1: turn(before + v) };
    });
    const act = a.active;
    const cur = act !== null ? data[act] : undefined;
    const mid = act !== null ? (segs[act].a0 + segs[act].a1) / 2 : 0;
    const center = totalLabel ?? copy.chart.total;
    return (_jsxs("div", { ...domProps(rest), "data-slot": "donut-chart", className: "kui-chart-donut", children: [_jsxs("div", { ref: wrap, className: "kui-chart-plot", style: { height: H }, children: [width > 0 && (_jsxs("svg", { role: "img", "aria-labelledby": titleId, "aria-describedby": frame.summaryId, width: width, height: H, className: "kui-chart-svg", onPointerLeave: a.leave, ...a.bind, children: [_jsx("title", { id: titleId, children: frame.title }), _jsx("path", { className: "kui-chart-ring", d: arc(cx, cy, RI, RO, 0, Math.PI * 2), fillRule: "evenodd" }), _jsx("g", { ref: layer, className: "kui-chart-spin", children: data.map((d, i) => values[i] > 0 ? (_jsx("path", { className: "kui-chart-slice", "data-index": i, d: arc(cx, cy, RI, act === i ? RO + 4 : RO, segs[i].a0, segs[i].a1), fillRule: "evenodd", fill: colors[i], opacity: act === null || act === i ? 1 : 0.5, onPointerEnter: (e) => e.pointerType === "mouse" && a.hover(i), onPointerDown: () => a.press(i) }, d.id)) : null) }), _jsx("text", { className: "kui-chart-center", x: cx, y: cy + 2, textAnchor: "middle", children: format(cur && act !== null ? values[act] : total) }), _jsx("text", { className: "kui-chart-center-label", x: cx, y: cy + 22, textAnchor: "middle", children: cur ? cur.label : center })] })), cur && act !== null && width > 0 && (_jsx(ChartTip, { x: cx + (RO + 10) * Math.sin(mid), y: cy - (RO + 10) * Math.cos(mid), width: width, title: frame.title, rows: [
                            {
                                color: colors[act],
                                label: cur.label,
                                value: `${format(values[act])} · ${share(values[act])}%`,
                            },
                        ] })), _jsx("div", { "aria-live": "polite", className: "kui-sr-only", "data-slot": "chart-live", children: cur && act !== null
                            ? `${cur.label} ${format(values[act])} ${share(values[act])}%`
                            : "" })] }), _jsx(Legend, { label: legendLabel, rows: data.map((d, i) => ({
                    label: d.label,
                    value: format(values[i]),
                    share: share(values[i]),
                    color: colors[i],
                })), activeIndex: act, onActiveChange: a.set })] }));
}
