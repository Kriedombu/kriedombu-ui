"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { TextArea as HeroTextArea } from "@heroui/react";
import { useRef } from "react";
import { FieldShell, setRef } from "./field-shell.js";
import { useFieldText } from "./use-field-text.js";
/** 여러 줄 입력(명세 14) */
export function TextArea({ value, defaultValue, onChange, rows = 4, autoGrow = false, placeholder, inputRef, ...common }) {
    const el = useRef(null);
    const field = useFieldText({
        value,
        defaultValue,
        onChange,
        inputRef: el,
        maxLength: common.maxLength,
        countBy: common.countBy,
    });
    // 자람: 같은 그리드 셀에 값을 그린 시각적으로 숨긴 텍스트와 겹친다 — 자바스크립트로 높이를 측정하지 않는다. 끝 빈칸은 마지막 줄바꿈도 자라게
    return (_jsx(FieldShell, { ...common, slot: "text-area", field: field, controlRef: el, children: _jsx("div", { className: "kui-grow", "data-grow": autoGrow ? "" : undefined, "data-one": rows === 1 ? "" : undefined, "data-v": autoGrow ? `${field.text} ` : undefined, style: { "--kui-rows": rows }, children: _jsx(HeroTextArea, { ref: (node) => {
                    el.current = node;
                    setRef(inputRef, node);
                }, rows: rows, placeholder: placeholder, "data-focus-target": "", className: "kui-box kui-textarea" }) }) }));
}
