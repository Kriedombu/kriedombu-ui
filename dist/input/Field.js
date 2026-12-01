"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Input } from "@heroui/react";
import { useId, useRef } from "react";
import { FieldShell, setRef, } from "./field-shell.js";
import { InputGroup, isAffixText } from "./InputGroup.js";
import { useFieldText } from "./use-field-text.js";
/** 입력 칸(명세 13) — 한 줄 글 */
export function Field({ value, defaultValue, onChange, type = "text", placeholder, prefix, suffix, inputRef, ...common }) {
    const uid = useId();
    const el = useRef(null);
    const ref = (node) => {
        el.current = node;
        setRef(inputRef, node);
    };
    const field = useFieldText({
        value,
        defaultValue,
        onChange,
        inputRef: el,
        maxLength: common.maxLength,
        countBy: common.countBy,
    });
    const prefixText = isAffixText(prefix) ? String(prefix) : undefined;
    const prefixId = prefixText ? `${uid}-prefix` : undefined;
    const suffixId = isAffixText(suffix) ? `${uid}-suffix` : undefined;
    return (_jsx(FieldShell, { ...common, slot: "field", type: type, field: field, controlRef: el, prefixText: prefixText, prefixId: prefixId, suffixId: suffixId, children: prefix || suffix ? (_jsx(InputGroup, { isDisabled: common.isDisabled, prefix: prefix, suffix: suffix, prefixId: prefixId, suffixId: suffixId, placeholder: placeholder, inputRef: ref })) : (_jsx(Input, { ref: ref, placeholder: placeholder, "data-focus-target": "", className: "kui-box kui-input" })) }));
}
