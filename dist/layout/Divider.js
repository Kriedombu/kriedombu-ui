"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 95 Divider — 나눔선(명세 40의 95). HeroUI Separator를 감싼다. 선은 테두리로 그려 강제 색 모드에서도 남는다
import { Separator } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
export function Divider({ orientation = "horizontal", isDecorative = true, ...rest }) {
    const own = {
        ...domProps(rest),
        "data-slot": "divider",
        "data-orientation": orientation,
        className: "kui-divider",
    };
    if (isDecorative)
        return (_jsx(Separator, { orientation: orientation, ...own, 
            // 장식 — 역할과 방향을 걷는다(react-aria는 role을 늘 separator로 덮는다)
            render: (p) => _jsx("div", { ...p, role: "none", "aria-orientation": undefined }) }));
    return (_jsx(Separator, { orientation: orientation, ...own, render: (p) => _jsx("div", { ...p, role: "separator" }) }));
}
