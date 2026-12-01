"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 94 SplitPane — 끄는 두 칸(명세 40의 94 · 05 40-14 · 40-28-30 · 60·70-30 · 화면 틀 1B · 2A)
// 처음 반반 · 최소 칸 320 · 글쇠 한 번에 5%(Home/End 끝) · Enter는 반반 ↔ 앞 폭 · 끌기를 대신하는 단추 셋.
// 폭은 앱이 기억한다(defaultRatio · onRatioChange). 부모 768 아래는 위아래로 이어지기만 한다(2A) — 아래에 고정하는 구역 이동 단추 줄은
// 두지 않는다(W2 판정 3-1 · 2026-11-30 — 모바일은 OS가 아래에 기능을 두고, 이 화면에 필요 없음). 넓고 좁은 꼴은 같은 DOM이라 넘나들어도 적던 글과 초점이 남는다
import { ChevronsLeft, ChevronsRight, Columns2 } from "lucide-react";
import { Children, useEffect, useId, useRef, useState, } from "react";
import { IconButton } from "../button/IconButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
const BAR = 8;
const STEP = 0.05;
/** 칸 하나 — 따로 스크롤하는 동안만 글쇠로 닿는다(넘칠 때 Tab · 이름은 sections의 글) */
function Cell({ id, pane, label, children, }) {
    const ref = useRef(null);
    const [over, setOver] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const measure = () => setOver(getComputedStyle(el).overflowY !== "visible" &&
            (el.scrollHeight > el.clientHeight + 1 ||
                el.scrollWidth > el.clientWidth + 1));
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        for (const c of el.children)
            ro.observe(c);
        return () => ro.disconnect();
    }, []);
    return (_jsx("div", { ref: ref, id: id, className: "kui-split-pane-cell", "data-pane": pane, tabIndex: over ? 0 : undefined, role: over && label ? "region" : undefined, "aria-label": over && label ? label : undefined, children: children }));
}
export function SplitPane({ ratio: own, defaultRatio = 0.5, onRatioChange, minSize = 320, label, sections, children, ...rest }) {
    const copy = useCopy();
    const [inner, setInner] = useState(defaultRatio);
    const [width, setWidth] = useState(0);
    const [dragging, setDragging] = useState(false);
    const prev = useRef(null);
    const root = useRef(null);
    const startId = useId();
    const endId = useId();
    const [a, b] = Children.toArray(children);
    useEffect(() => {
        const el = root.current;
        if (!el)
            return;
        const ro = new ResizeObserver(() => setWidth(el.clientWidth));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const avail = Math.max(width - BAR, 1);
    const min = width ? Math.min(0.5, minSize / avail) : 0;
    const max = width ? Math.max(0.5, 1 - minSize / avail) : 1;
    const clamp = (r) => Math.min(max, Math.max(min, r));
    const ratio = clamp(own ?? inner);
    const set = (r) => {
        const next = clamp(r);
        if (own === undefined)
            setInner(next);
        onRatioChange?.(next);
    };
    const onKeyDown = (e) => {
        let next = null;
        if (e.key === "ArrowLeft")
            next = ratio - STEP;
        else if (e.key === "ArrowRight")
            next = ratio + STEP;
        else if (e.key === "Home")
            next = min;
        else if (e.key === "End")
            next = max;
        else if (e.key === "Enter") {
            // 반반 ↔ 앞 폭(05 40-30 — 접기는 최소 320과 부딪쳐 쓰지 않는다)
            if (Math.abs(ratio - 0.5) < 0.001)
                next = prev.current ?? 0.5;
            else {
                prev.current = ratio;
                next = 0.5;
            }
        }
        if (next === null)
            return;
        e.preventDefault();
        set(next);
    };
    const fromPointer = (x) => {
        const r = root.current?.getBoundingClientRect();
        if (!r)
            return ratio;
        return clamp((x - r.left - BAR / 2) / avail);
    };
    const onPointerDown = (e) => {
        if (e.button !== 0)
            return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.focus({ preventScroll: true });
        setDragging(true);
    };
    const onPointerMove = (e) => {
        if (!dragging)
            return;
        const next = fromPointer(e.clientX);
        if (own === undefined)
            setInner(next);
    };
    const onPointerUp = (e) => {
        if (!dragging)
            return;
        setDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);
        set(fromPointer(e.clientX));
    };
    const pct = (v) => Math.round(v * 100);
    const name = label ?? copy.splitPane.label;
    return (_jsx("div", { ...domProps(rest), ref: root, "data-slot": "split-pane", "data-dragging": dragging ? "" : undefined, className: "kui-split-pane", style: { ["--_r"]: String(ratio) }, children: _jsxs("div", { className: "kui-split-pane-grid", children: [_jsx(Cell, { id: startId, pane: "start", label: sections?.[0]?.label, children: a }), _jsx("div", { className: "kui-split-pane-bar", role: "separator", "aria-orientation": "vertical", "aria-label": name, "aria-controls": startId, "aria-valuenow": pct(ratio), "aria-valuetext": copy.splitPane.value(sections?.[0]?.label ?? copy.splitPane.startPane, pct(ratio)), "aria-valuemin": pct(min), "aria-valuemax": pct(max), tabIndex: 0, onKeyDown: onKeyDown, onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: onPointerUp, onPointerCancel: () => setDragging(false), children: _jsx("span", { className: "kui-split-pane-grip", "aria-hidden": "true" }) }), _jsxs("div", { className: "kui-split-pane-tools", role: "group", "aria-label": copy.splitPane.tools(name), children: [_jsx(IconButton, { size: "xs", label: copy.splitPane.start, icon: _jsx(ChevronsRight, {}), onPress: () => set(max) }), _jsx(IconButton, { size: "xs", label: copy.splitPane.even, icon: _jsx(Columns2, {}), onPress: () => set(0.5) }), _jsx(IconButton, { size: "xs", label: copy.splitPane.end, icon: _jsx(ChevronsLeft, {}), onPress: () => set(min) })] }), _jsx(Cell, { id: endId, pane: "end", label: sections?.[1]?.label, children: b })] }) }));
}
