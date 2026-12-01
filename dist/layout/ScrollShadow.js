"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 96 ScrollShadow — 넘치는 칸의 남은 쪽 가장자리를 바래게(명세 40의 96 · 05 40-31). HeroUI ScrollShadow를 감싼다
// 원본: 대런 어드민 components/kit/data-table.tsx:70-81(바램 24) · 견본 부품.css:128 · :407
// 바램(mask)은 칸 자신의 초점 고리까지 지우므로, 고리는 바래지 않는 바깥 상자에 그린다
import { ScrollShadow as HeroScrollShadow } from "@heroui/react";
import { useRef, useState } from "react";
import { domProps } from "../core/dom-props.js";
export function ScrollShadow({ orientation = "horizontal", size = 24, fadeEdge = "both", label, children, ...rest }) {
    const [over, setOver] = useState(false);
    const box = useRef(null);
    const ring = (e, on) => {
        if (e.target !== e.currentTarget)
            return;
        if (on && !e.currentTarget.matches(":focus-visible"))
            return;
        box.current?.toggleAttribute("data-focus-visible", on);
    };
    return (_jsx("div", { ref: box, className: "kui-scroll-box", "data-orientation": orientation, children: _jsx(HeroScrollShadow, { ...domProps(rest), "data-slot": "scroll-shadow", "data-fade-edge": fadeEdge, className: "kui-scroll", orientation: orientation, size: size, onVisibilityChange: (v) => setOver(v !== "none"), ...(label && {
                role: "region",
                "aria-label": label,
                tabIndex: over ? 0 : undefined,
                onFocus: (e) => ring(e, true),
                onBlur: (e) => ring(e, false),
            }), children: children }) }));
}
