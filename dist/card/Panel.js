"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 48 Panel — 읽는 판(명세 40의 48 · 05 40-1 · 40-2). HeroUI Card를 section · aside · div로 그린다. 그림자 없음
// 원본: 대런 어드민 components/kit/panel.tsx:10-40 · 웹 인라인 카드(home-sections.tsx:25)
import { Card } from "@heroui/react";
import { createContext, useContext, useId, } from "react";
import { domProps } from "../core/dom-props.js";
/** AsidePanel 안 — 겹친 aside를 만들지 않는다(05 40-17) */
const InAsideContext = createContext(false);
export const InAsideProvider = InAsideContext.Provider;
export const useInAside = () => useContext(InAsideContext);
/** 판의 안쪽 — 54 · 53이 같은 머리를 쓴다 */
export function PanelFrame({ title, headingLevel = 3, description, actions, as = "section", titleRef, children, slot = "panel", className, head, ...rest }) {
    const titleId = useId();
    const inAside = useInAside();
    const label = rest["aria-label"];
    const named = Boolean(title || label);
    // 이름 없는 구역은 만들지 않는다 · aside 안의 aside는 section(05 40-17)
    const tag = as === "div" || (as === "section" && !named)
        ? "div"
        : as === "aside" && inAside
            ? named
                ? "section"
                : "div"
            : as;
    const Heading = `h${headingLevel}`;
    const hasHead = Boolean(title || description || actions);
    return (_jsxs(Card, { ...domProps(rest), "data-slot": slot, className: className ?? "kui-panel", "aria-labelledby": title && tag !== "div" ? titleId : undefined, "aria-label": !title && tag !== "div" ? label : undefined, render: (p) => {
            const Tag = tag;
            return _jsx(Tag, { ...p });
        }, children: [head
                ? head(titleId)
                : hasHead && (_jsxs("div", { className: "kui-panel-head", children: [_jsxs("div", { className: "kui-panel-titles", children: [title && (_jsx(Heading, { id: titleId, ref: titleRef, tabIndex: titleRef ? -1 : undefined, className: "kui-panel-title", children: title })), description && (_jsx("div", { className: "kui-panel-description", children: description }))] }), actions && _jsx("div", { className: "kui-panel-actions", children: actions })] })), children] }));
}
export function Panel(props) {
    return _jsx(PanelFrame, { ...props });
}
