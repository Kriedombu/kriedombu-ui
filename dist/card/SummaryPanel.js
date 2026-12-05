"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 54 SummaryPanel · AsidePanel · ActivityPanel — 요약 판 · 옆칸 · 활동 카드(명세 40의 54 · 05 40-15 · 40-16 · 40-17)
// 원본: 대런 어드민 components/kit/side-panel.tsx:12-61 · 77-126 · 웹 checkout-form.tsx:510-533(따라오는 판)
// 활동의 얼굴 사진은 88 Avatar(크기 text — 본문 줄 + 보조 줄, 장식)
import { useEffect, useRef, useState } from "react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Avatar } from "../text/Avatar.js";
import { InAsideProvider, PanelFrame } from "./Panel.js";
import { observeSize } from "../core/observe-size.js";
export function SummaryPanel({ title, headingLevel = 2, meta, children, footer, isSticky = false, ...rest }) {
    const ref = useRef(null);
    const [tall, setTall] = useState(false);
    useEffect(() => {
        const el = ref.current?.parentElement;
        if (!isSticky || !el)
            return;
        const measure = () => {
            // 변수는 4rem일 수도 있다 — 길이로 풀어 잰다
            const probe = document.createElement("div");
            probe.style.cssText =
                "position:absolute;visibility:hidden;height:var(--kui-header-h)";
            document.body.append(probe);
            const head = probe.offsetHeight;
            probe.remove();
            setTall(el.offsetHeight > window.innerHeight - head);
        };
        measure();
        const stop = observeSize(el, measure);
        window.addEventListener("resize", measure);
        return () => {
            stop();
            window.removeEventListener("resize", measure);
        };
    }, [isSticky]);
    return (_jsxs(PanelFrame, { ...rest, as: "aside", title: title, headingLevel: headingLevel, slot: "summary-panel", className: "kui-panel kui-summary", "data-sticky": isSticky && !tall ? "" : undefined, head: (id) => {
            const Heading = `h${headingLevel}`;
            return (_jsxs("div", { className: "kui-summary-head", ref: ref, children: [_jsx(Heading, { id: id, className: "kui-panel-title", children: title }), meta && _jsx("div", { className: "kui-summary-meta", children: meta })] }));
        }, children: [children, footer && _jsx("div", { className: "kui-summary-footer", children: footer })] }));
}
/** 상세 오른쪽 열 — 카드들을 세로로. 안의 요약 판은 section이 된다 */
export function AsidePanel({ children, ...rest }) {
    return (_jsx("aside", { ...domProps(rest, "aside-panel"), className: "kui-aside", children: _jsx(InAsideProvider, { value: true, children: children }) }));
}
export function ActivityPanel({ title, headingLevel = 3, items, emptyText, ...rest }) {
    const copy = useCopy();
    return (_jsx(PanelFrame, { ...rest, title: title ?? copy.activity.title, headingLevel: headingLevel, slot: "activity-panel", children: items.length === 0 ? (_jsx("p", { className: "kui-activity-empty", children: emptyText ?? copy.activity.empty })) : (_jsx("ol", { className: "kui-activity", children: items.map((a, i) => (_jsxs("li", { className: "kui-activity-item", children: [_jsx(Avatar, { name: a.who, size: "text" }), _jsxs("div", { className: "kui-activity-text", children: [_jsxs("p", { children: [_jsx("span", { className: "kui-activity-who", children: a.who }), " ", a.what] }), _jsx("p", { className: "kui-activity-when", children: a.when })] })] }, i))) })) }));
}
