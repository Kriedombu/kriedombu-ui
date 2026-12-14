"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { assertField } from "../input/field-parts.js";
import { EMPTY_KEY, SelectBase } from "./select-base.js";
import { useControlled } from "./use-controlled.js";
/** 선택 필드(명세 31) */
export function Select({ options, value, defaultValue = null, onChange, placeholder, emptyOption, width, ...field }) {
    assertField(field, "Select");
    const [picked, setPicked] = useControlled(value, defaultValue, onChange);
    // 「정하지 않음」을 직접 골랐는지 — 처음부터 null이면 자리 표시자(05 10-15)
    const [choseEmpty, setChoseEmpty] = useState(false);
    if (process.env.NODE_ENV !== "production" &&
        picked !== null &&
        !options.some((o) => o.value === picked))
        console.warn(`Select: 값 「${picked}」이 보기에 없습니다`);
    const isEmpty = picked === null && choseEmpty && Boolean(emptyOption);
    const key = isEmpty ? EMPTY_KEY : picked;
    const text = isEmpty
        ? emptyOption
        : (options.find((o) => o.value === picked)?.label ?? "");
    return (_jsx(SelectBase, { slot: "select", mode: "single", field: field, options: options, emptyOption: emptyOption, keys: key, onKeys: (k) => {
            const next = k === EMPTY_KEY || k === null ? null : String(k);
            setChoseEmpty(k === EMPTY_KEY);
            setPicked(next);
        }, text: text, placeholder: placeholder, width: width }));
}
