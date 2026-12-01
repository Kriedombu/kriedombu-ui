"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 입력 앞뒤 붙임(명세 109) — 13 · 15 · 24의 상자. 글이면 흐린 글(길면 부모의 40%까지 · 말줄임 · 풍선), 단추면 초점이 입력으로 튀지 않게 막는다
import { InputGroup as HeroInputGroup } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
import { Truncate } from "../text/Truncate.js";
function Affix({ id, side, hasLine, isDisabled, children, }) {
    const isText = isAffixText(children);
    const Part = side === "prefix" ? HeroInputGroup.Prefix : HeroInputGroup.Suffix;
    return (_jsx(Part, { className: "kui-affix", "data-side": side, "data-kind": isText ? "text" : "node", "data-line": hasLine ? undefined : "none", "aria-disabled": isDisabled || undefined, 
        // HeroUI InputGroup은 안쪽 누름을 모두 입력 초점으로 돌린다 — 단추는 자기 초점을 지킨다
        onClick: isText ? undefined : (e) => e.stopPropagation(), children: isText ? (_jsx(Truncate, { id: id, children: String(children) })) : (_jsx("span", { id: id, className: "kui-affix-node", children: children })) }));
}
export const isAffixText = (v) => typeof v === "string" || typeof v === "number";
const has = (v) => v !== undefined && v !== null && v !== false && v !== "";
export function InputGroup({ prefix, suffix, prefixId, suffixId, placeholder, inputRef, inputLabel, isNumeric, hasLine = true, isDisabled, children, ...rest }) {
    return (_jsxs(HeroInputGroup, { ...domProps(rest), "data-slot": rest["data-slot"] ?? "input-group", className: "kui-box kui-input-group", children: [has(prefix) && (_jsx(Affix, { id: prefixId, side: "prefix", hasLine: hasLine, isDisabled: isDisabled, children: prefix })), children ?? (_jsx(HeroInputGroup.Input, { ref: inputRef, placeholder: placeholder, "aria-label": inputLabel, "data-focus-target": "", "data-numeric": isNumeric ? "" : undefined, "data-before-affix": has(suffix) ? "" : undefined, className: "kui-input-inner" })), has(suffix) && (_jsx(Affix, { id: suffixId, side: "suffix", hasLine: hasLine, isDisabled: isDisabled, children: suffix }))] }));
}
