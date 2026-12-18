"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 97 차트 템플릿 — 제목 + 글 요약 + 그림 + 범례. 그림은 요약을 설명으로 잇는다(aria-describedby). 대런 어드민 charts/frame.tsx:10-128 · 복원-D:184-185
// 색만으로 뜻을 전하지 않는다 — 범례는 글 + 값 + 비율, 색 점은 장식
import { createContext, useContext, useId, useLayoutEffect, useRef, } from "react";
import { domProps } from "../core/dom-props.js";
import { comma } from "./chart-math.js";
export const TONE_FILL = {
    accent: "var(--accent)",
    warning: "var(--warning-soft-foreground)",
    success: "var(--success-soft-foreground)",
    danger: "var(--danger)",
};
const FrameContext = createContext(null);
/** 그림이 템플릿 안에 있는지 — 요약 없는 차트는 만들 수 없다(05 40-32) */
export function useChartFrame(where) {
    const v = useContext(FrameContext);
    if (!v) {
        if (process.env.NODE_ENV !== "production")
            throw new Error(`${where}: ChartFrame 안에서 씁니다(제목 · 요약 필수)`);
        return { title: "", summaryId: "" };
    }
    return v;
}
export function ChartFrame({ title, headingLevel = 3, summary, empty, children, ...rest }) {
    const summaryId = useId();
    const H = `h${headingLevel}`;
    return (_jsxs("figure", { ...domProps(rest, "chart-frame"), className: "kui-chart", children: [_jsxs("figcaption", { className: "kui-chart-caption", children: [_jsx(H, { className: "kui-chart-title", children: title }), _jsx("p", { id: summaryId, className: "kui-chart-summary", children: summary })] }), _jsx(FrameContext.Provider, { value: { title, summaryId, empty }, children: children })] }));
}
/** 그림 속 값을 숨긴 표로 — role=img 안(막대 · 점 · 축 글)은 스크린 리더가 읽지 않아 요약 한 줄 말고 값에 닿지 않았다.
 *  보이는 그림은 그대로 · 스크린 리더는 표 탐색으로 값마다(W3C WAI Complex Images 「자료 표」) */
export function ChartData({ rows, head, }) {
    const frame = useChartFrame("ChartData");
    return (_jsx("div", { "data-slot": "chart-data", className: "kui-sr-block", children: _jsxs("table", { children: [_jsx("caption", { children: frame.title }), head && (_jsx("thead", { children: _jsx("tr", { children: head.map((h, i) => (_jsx("th", { scope: "col", children: h }, i))) }) })), _jsx("tbody", { children: rows.map((r, i) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: r.label }), _jsx("td", { children: r.value }), r.more?.map((m, j) => (_jsx("td", { children: m }, j)))] }, `${r.label}-${i}`))) })] }) }));
}
/** 범례 — 색 점(장식) + 이름 + 값 + 비율. 올리면 같은 데이터 포인트를 고른다 */
export function Legend({ rows, label, activeIndex, onActiveChange, ...rest }) {
    return (_jsx("ul", { ...domProps(rest, "chart-legend"), "aria-label": label, className: "kui-chart-legend", children: rows.map((r, i) => (_jsxs("li", { "data-on": activeIndex === i || undefined, onPointerEnter: () => onActiveChange?.(i), onPointerLeave: () => onActiveChange?.(null), children: [r.line ? (_jsx(LineKey, { color: r.color ?? TONE_FILL[r.tone ?? "accent"], line: r.line })) : (_jsx("i", { "aria-hidden": "true", className: "kui-chart-swatch", style: { background: r.color ?? TONE_FILL[r.tone ?? "accent"] } })), _jsx("span", { className: "kui-chart-legend-label", children: r.label }), r.value !== undefined && (_jsx("b", { className: "kui-chart-legend-value", children: typeof r.value === "number" ? comma(r.value) : r.value })), r.share !== undefined && (_jsxs("span", { className: "kui-chart-legend-share", children: [r.share, "%"] }))] }, `${r.label}-${i}`))) }));
}
/** 점선 간격 — 지름 2 점 사이 4(Polaris Viz 비교 시리즈 꼴) */
export const DOTTED = "0.1 4";
/** 범례 · 툴팁의 선 모양 — 그림의 선과 같은 굵기 · 끝 모양(장식) */
function LineKey({ color, line }) {
    return (_jsx("svg", { "aria-hidden": "true", className: "kui-chart-key", "data-line": line, width: 16, height: 4, viewBox: "0 0 16 4", children: _jsx("line", { x1: 1, x2: 15, y1: 2, y2: 2, stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeDasharray: line === "dotted" ? DOTTED : undefined }) }));
}
/** 툴팁 — 그림 밖 div(읽지 않음). 기준점 위에 띄우고 패널 밖으로 나가지 않게 붙든다 */
export function ChartTip({ x, y, width, title, rows, }) {
    const box = useRef(null);
    // 너비는 글에 맞춘다(줄을 꺾지 않음) — 그린 뒤 측정한 너비로 패널 안에
    useLayoutEffect(() => {
        const el = box.current;
        if (!el)
            return;
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        el.style.left = `${Math.max(0, Math.min(width - w, x - w / 2))}px`;
        el.style.top = `${Math.max(0, y - h - 8)}px`;
    });
    return (_jsxs("div", { ref: box, "aria-hidden": "true", "data-slot": "chart-tip", className: "kui-chart-tip", children: [_jsx("div", { className: "kui-chart-tip-title", children: title }), rows.map((r) => (_jsxs("div", { className: "kui-chart-tip-row", children: [r.line ? (_jsx(LineKey, { color: r.color, line: r.line })) : (_jsx("i", { className: "kui-chart-swatch", style: { background: r.color } })), _jsx("span", { children: r.label }), _jsx("b", { children: r.value })] }, r.label)))] }));
}
