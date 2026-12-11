"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 74 됨 · 안 됨 — 빈칸으로 안 됨을 전하지 않는다
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { StatusIcon } from "./StatusIcon.js";
export function Mark({ isOn, children, ...rest }) {
    const copy = useCopy().mark;
    return (_jsxs("span", { ...domProps(rest, "mark"), "data-on": isOn ? "" : undefined, className: "kui-mark", children: [_jsx(StatusIcon, { kind: isOn ? "success" : "danger", size: 16 }), _jsx(SrGap, {}), _jsx("span", { children: children ?? (isOn ? copy.yes : copy.no) }), _jsx(SrGap, {})] }));
}
