"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { assertField } from "../input/field-parts.js";
import { SelectBase } from "./select-base.js";
import { useControlled } from "./use-controlled.js";
const NONE = [];
/** 여러 개 선택(명세 33) */
export function MultiSelect({ options, value, defaultValue = NONE, onChange, formatValue, placeholder, ...field }) {
    assertField(field, "MultiSelect");
    const copy = useCopy();
    const [picked, setPicked] = useControlled(value, defaultValue, onChange && ((v) => onChange([...v])));
    const text = !picked.length
        ? ""
        : formatValue
            ? formatValue(picked)
            : // 보기의 차례로 잇는다 — 고른 차례가 바뀌어도 글이 같다
                options
                    .filter((o) => picked.includes(o.value))
                    .map((o) => o.label)
                    .join(copy.multi.separator);
    return (_jsx(SelectBase, { slot: "multi-select", mode: "multiple", field: field, options: options, keys: picked, onKeys: (k) => setPicked(k.map(String)), text: text, placeholder: placeholder }));
}
