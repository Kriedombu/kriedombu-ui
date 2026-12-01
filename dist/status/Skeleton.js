"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 71 뼈대 — 실제 글이 올 때 자리가 밀리지 않게 줄 높이가 같다. 언제 보일지(1초 · 4초)는 앱이 고른다(delay 없음)
import { Skeleton as HeroSkeleton } from "@heroui/react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function Skeleton({ shape = "line", width = "100%", lines = 1, ...rest }) {
    const bar = (w, key) => (_jsx(HeroSkeleton, { ...(key === undefined && { ...domProps(rest), "data-slot": "skeleton" }), animationType: "none", "aria-hidden": "true", "data-shape": shape, className: "kui-skeleton", style: { width: w } }, key));
    if (shape !== "line" || lines <= 1)
        return bar(width);
    return (_jsx("div", { ...domProps(rest), "data-slot": "skeleton", "aria-hidden": "true", className: "kui-skeleton-lines", style: { width }, children: Array.from({ length: lines }, (_, i) => bar(i === lines - 1 ? "60%" : "100%", i)) }));
}
/** 묶음 — 읽는 글 하나, 조각은 모두 장식 */
export function SkeletonGroup({ label, children, ...rest }) {
    const copy = useCopy();
    return (_jsxs("div", { ...domProps(rest), "data-slot": "skeleton-group", "aria-busy": "true", className: "kui-skeleton-group", children: [_jsx("span", { role: "status", className: "kui-sr-only", children: label ?? copy.skeleton.label }), _jsx("div", { "aria-hidden": "true", className: "kui-skeleton-body", children: children })] }));
}
