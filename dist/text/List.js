import { jsx as _jsx } from "react/jsx-runtime";
// 87 점 목록 · 번호 목록(명세 60의 87) — 점 목록의 앞 표시는 체크(판정 7B · 장식이라 읽지 않음), 오류 목록은 이 부품을 쓰지 않는다
// 원본: 웹 app/(site)/my/withdraw/page.tsx:37 등 · 견본 견본.jsx:186 · 부품.css:140 · 169
import { Children } from "react";
import { domProps } from "../core/dom-props.js";
const rows = (items, children) => (items ?? Children.toArray(children)).map((x, i) => _jsx("li", { children: x }, i));
export function BulletList({ items, children, mark = "check", ...rest }) {
    return (_jsx("ul", { ...domProps(rest), "data-slot": "bullet-list", "data-mark": mark, className: "kui-bullet-list", children: rows(items, children) }));
}
export function NumberList({ items, children, ...rest }) {
    const list = rows(items, children);
    return (_jsx("ol", { ...domProps(rest), "data-slot": "number-list", "data-digits": Math.min(String(list.length).length, 3), className: "kui-number-list", children: list }));
}
