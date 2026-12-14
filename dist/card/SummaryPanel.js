"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { Avatar } from "../text/Avatar.js";
import { InAsideProvider, PanelFrame } from "./Panel.js";
export function SummaryPanel({ title, headingLevel = 2, meta, children, footer, ...rest }) {
    return (_jsxs(PanelFrame, { ...rest, as: "aside", title: title, headingLevel: headingLevel, slot: "summary-panel", className: "kui-panel kui-summary", head: (id) => {
            const Heading = `h${headingLevel}`;
            return (_jsxs("div", { className: "kui-summary-head", children: [_jsx(Heading, { id: id, className: "kui-panel-title", children: title }), meta && _jsx("div", { className: "kui-summary-meta", children: meta })] }));
        }, children: [children, footer && _jsx("div", { className: "kui-summary-footer", children: footer })] }));
}
/** 상세 오른쪽 열 — 카드들을 세로로. 안의 요약 패널은 section이 된다 */
export function AsidePanel({ children, ...rest }) {
    return (_jsx("aside", { ...domProps(rest, "aside-panel"), className: "kui-aside", children: _jsx(InAsideProvider, { value: true, children: children }) }));
}
export function ActivityPanel({ title, headingLevel = 3, items, emptyText, ...rest }) {
    const copy = useCopy();
    return (_jsx(PanelFrame, { ...rest, title: title ?? copy.activity.title, headingLevel: headingLevel, slot: "activity-panel", children: items.length === 0 ? (_jsx("p", { className: "kui-activity-empty", children: emptyText ?? copy.activity.empty })) : (_jsx("ol", { className: "kui-activity", children: items.map((a, i) => (_jsxs("li", { className: "kui-activity-item", children: [_jsx(Avatar, { name: a.who, size: "text" }), _jsxs("div", { className: "kui-activity-text", children: [_jsxs("p", { children: [_jsx("span", { className: "kui-activity-who", children: a.who }), " ", _jsx(SrGap, {}), a.what] }), _jsx("p", { className: "kui-activity-when", children: a.when })] })] }, i))) })) }));
}
