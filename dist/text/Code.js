import { jsx as _jsx } from "react/jsx-runtime";
// 112 코드 글 · 글쇠(명세 60의 112 · 05 60-13) — Code는 바탕 없이 고정폭, Kbd는 HeroUI Kbd에 1px 투명 테두리(강제 색에서 보임)
// 원본: 웹 app/globals.css:271-273 · 견본 견본.jsx:190
import { Kbd as HeroKbd } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
export function Code({ children, isKorean = false, ...rest }) {
    return (_jsx("code", { ...domProps(rest), "data-slot": "code", "data-korean": isKorean ? "" : undefined, className: "kui-code", children: children }));
}
export function Kbd({ children, ...rest }) {
    return (_jsx(HeroKbd, { ...domProps(rest), "data-slot": "kbd", className: "kui-kbd", children: children }));
}
