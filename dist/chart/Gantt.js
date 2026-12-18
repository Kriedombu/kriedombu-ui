"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { ScrollShadow } from "../layout/ScrollShadow.js";
import { EmptyValue } from "../text/Num.js";
import { cleanValue } from "./chart-math.js";
import { TONE_FILL, useChartFrame } from "./ChartFrame.js";
const DAY = 864e5;
/** ISO 날을 날 수로(UTC — 시간대와 상관없음). 꼴이 틀리면 개발 때 던지고 운영에서는 NaN(그 막대를 그리지 않음) */
function dayOf(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    if (m)
        return Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY;
    if (process.env.NODE_ENV !== "production")
        throw new Error(`Gantt: 날짜는 ISO(2026-12-01)로 씁니다 — ${iso}`);
    return NaN;
}
const parts = (d) => {
    const t = new Date(d * DAY);
    return {
        y: t.getUTCFullYear(),
        m: t.getUTCMonth() + 1,
        d: t.getUTCDate(),
        /** 0 = 일요일 */
        w: t.getUTCDay(),
    };
};
const pad = (n) => String(n).padStart(2, "0");
/** 기간 길이(날 수)로 눈금 단위 — 칸이 너무 많거나 적지 않게(일 31 · 주 26 · 그 위는 달) */
export function ganttUnit(days) {
    return days <= 31 ? "day" : days <= 182 ? "week" : "month";
}
const startOf = (d, unit) => {
    const p = parts(d);
    if (unit === "week")
        return d - ((p.w + 6) % 7);
    if (unit === "month")
        return Date.UTC(p.y, p.m - 1, 1) / DAY;
    return d;
};
const endOf = (d, unit) => {
    const p = parts(d);
    if (unit === "week")
        return d + ((7 - p.w) % 7);
    if (unit === "month")
        return Date.UTC(p.y, p.m, 0) / DAY;
    return d;
};
/** 두 줄 눈금(큰 단위 위 · 작은 단위 아래 — 간트 도구의 두 단 시간 눈금). 위 줄은 기간 처음과 큰 단위가 바뀌는 곳에만 —
 *  일: 위 「2026.12」(달) · 아래 「1」 「2」 … / 주: 위 「2026」(해) · 아래 월요일 「12.07」 / 달: 위 「2026」(해) · 아래 「12월」 */
export function ganttTicks(from, to, unit, month) {
    const major = [];
    const minor = [];
    // 위 줄 — 처음은 늘 · 다음은 큰 단위의 처음(일 단위는 1일 · 나머지는 1월 1일)
    const big = (d, first) => {
        const p = parts(d);
        if (unit === "day") {
            if (first || p.d === 1)
                major.push({ at: d, label: `${p.y}.${pad(p.m)}` });
        }
        else if (first || (p.m === 1 && p.d <= (unit === "week" ? 7 : 1)))
            major.push({ at: d, label: String(p.y) });
    };
    if (unit === "day") {
        for (let d = from; d <= to; d++) {
            big(d, d === from);
            minor.push({ at: d, label: String(parts(d).d) });
        }
    }
    else if (unit === "week") {
        big(from, true);
        for (let d = from + ((8 - parts(from).w) % 7); d <= to; d += 7) {
            const p = parts(d);
            if (d !== from)
                big(d, false);
            minor.push({ at: d, label: `${pad(p.m)}.${pad(p.d)}` });
        }
    }
    else {
        big(from, true);
        const p0 = parts(from);
        for (let i = p0.d === 1 ? 0 : 1;; i++) {
            const d = Date.UTC(p0.y, p0.m - 1 + i, 1) / DAY;
            if (d > to)
                break;
            if (d !== from)
                big(d, false);
            minor.push({ at: d, label: month(parts(d).m) });
        }
    }
    return { major, minor };
}
/** 눈금 한 칸의 최소 너비 — 아래 줄 글 「31」 · 「12.07」 · 「12월」이 들어가는 간격 토큰(넘치면 가로 스크롤) */
const UNIT_W = {
    day: { days: 1, w: "var(--kui-space-6)" },
    week: { days: 7, w: "var(--kui-space-8)" },
    month: { days: 365.25 / 12, w: "var(--kui-space-9)" },
};
const clamp = (v) => Math.max(0, Math.min(1, v));
export function Gantt({ rows, from, to, ...rest }) {
    const frame = useChartFrame("Gantt");
    const c = useCopy().gantt;
    if (!rows.length)
        return _jsx(_Fragment, { children: frame.empty ?? null });
    const spans = rows.map((r) => {
        const s = dayOf(r.start.dateTime);
        const e = dayOf(r.end.dateTime);
        if (e < s && process.env.NODE_ENV !== "production")
            throw new Error(`Gantt: 「${r.label}」의 끝(${r.end.dateTime})이 시작(${r.start.dateTime})보다 앞입니다`);
        return [s, Math.max(s, e)];
    });
    const ok = spans.filter(([s, e]) => Number.isFinite(s + e));
    const lo = from
        ? dayOf(from)
        : Math.min(...ok.map(([s]) => s), Number.POSITIVE_INFINITY);
    const hi = to ? dayOf(to) : Math.max(...ok.map(([, e]) => e), lo);
    const unit = ganttUnit(Math.max(1, hi - lo + 1));
    const f = from ? lo : startOf(lo, unit);
    const t = Math.max(f, to ? hi : endOf(hi, unit));
    const span = t - f + 1;
    const { major, minor: ticks } = Number.isFinite(span)
        ? ganttTicks(f, t, unit, c.month)
        : { major: [], minor: [] };
    const x = (d) => clamp((d - f) / span);
    const hasProgress = rows.some((r) => r.progress !== undefined);
    const scaleW = `calc(${(span / UNIT_W[unit].days).toFixed(2)} * ${UNIT_W[unit].w})`;
    return (_jsx("div", { ...domProps(rest, "gantt"), className: "kui-gantt", "data-unit": unit, children: _jsx(ScrollShadow, { orientation: "horizontal", size: 24, label: frame.title, children: _jsxs("table", { className: "kui-gantt-table", "aria-describedby": frame.summaryId, children: [_jsx("caption", { className: "kui-sr-only", children: frame.title }), _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: c.task }), _jsx("th", { scope: "col", children: c.start }), _jsx("th", { scope: "col", children: c.end }), hasProgress && (_jsx("th", { scope: "col", className: "kui-gantt-num", children: c.progress })), _jsxs("th", { scope: "col", className: "kui-gantt-lane", children: [_jsx("span", { className: "kui-sr-only", children: c.schedule }), _jsxs("span", { "aria-hidden": "true", "data-slot": "gantt-scale", className: "kui-gantt-scale", style: { minWidth: scaleW }, children: [_jsx("span", { className: "kui-gantt-row", children: major.map((k) => (_jsx("span", { className: "kui-gantt-major", style: { "--_x": x(k.at) }, children: k.label }, k.at))) }), _jsx("span", { className: "kui-gantt-row", children: ticks.map((k) => (_jsx("span", { className: "kui-gantt-tick", style: { "--_x": x(k.at) }, children: k.label }, k.at))) })] })] })] }) }), _jsx("tbody", { children: rows.map((r, i) => {
                            const [s, e] = spans[i];
                            const a = x(s);
                            const b = x(e + 1);
                            const p = r.progress === undefined
                                ? undefined
                                : Math.round(Math.min(100, cleanValue(r.progress, "Gantt")));
                            return (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: r.label }), _jsx("td", { children: _jsx("time", { dateTime: r.start.dateTime, children: r.start.text }) }), _jsx("td", { children: _jsx("time", { dateTime: r.end.dateTime, children: r.end.text }) }), hasProgress && (_jsx("td", { className: "kui-gantt-num", children: p === undefined ? _jsx(EmptyValue, {}) : `${p}%` })), _jsx("td", { className: "kui-gantt-lane", children: _jsxs("span", { "aria-hidden": "true", className: "kui-gantt-track", children: [ticks.map((k) => k.at > f ? (_jsx("span", { className: "kui-gantt-grid", style: { "--_x": x(k.at) } }, k.at)) : null), b > a && (_jsx("span", { "data-slot": "gantt-bar", "data-progress": p, className: "kui-gantt-bar", style: {
                                                        "--_s": a,
                                                        "--_w": b - a,
                                                        "--_p": p === undefined ? 1 : p / 100,
                                                        "--_c": TONE_FILL[r.tone ?? "accent"],
                                                    }, children: _jsx("span", { className: "kui-gantt-done" }) }))] }) })] }, r.id));
                        }) })] }) }) }));
}
