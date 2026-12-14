"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// segmented control · 점수 스케일(명세 35) — 옮기면 바로 선택되는 라디오 그룹. HeroUI ToggleButtonGroup은 화살표가 포커스만 옮겨 쓰지 않는다
import { useRef } from "react";
import { Radio, RadioGroup } from "react-aria-components";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { assertField, FieldLabel, FieldNote, saidName, } from "../input/field-parts.js";
import { splitField } from "./choice-field.js";
import { useInputAttrs } from "./input-attrs.js";
import { useControlled } from "./use-controlled.js";
import { useEarlyOne } from "./use-early.js";
export function SegmentedControl({ options, value, defaultValue = null, onChange, fullWidth = false, scale = "auto", ...props }) {
    assertField(props, "SegmentedControl");
    const copy = useCopy();
    const f = splitField(props);
    // 읽기 전용은 이름에 — NVDA는 라디오 그룹의 읽기 전용을 말하지 않는다
    const said = f.isReadOnly && copy.select.readOnly;
    const [picked, setPicked] = useControlled(value, defaultValue, onChange);
    const first = options.find((o) => !o.isDisabled)?.value;
    // 하이드레이션 전에 누른 세그먼트 — 하이드레이션 직후 받는다(05 20-5). 막힌 세그먼트 · 마감 · 비활성 그룹은 받지 않는다
    const box = useRef(null);
    useEarlyOne(box, picked, setPicked, (v) => !f.isLocked &&
        !f.isDisabled &&
        options.some((o) => o.value === v && !o.isDisabled));
    return (_jsxs(RadioGroup, { ...domProps(f.rest, "segmented-control"), ...saidName(f.rest["aria-label"], said), ...f.state, "data-scale": scale, "data-full": fullWidth || undefined, className: "kui-seg", value: picked, onChange: setPicked, orientation: "horizontal", name: f.name, form: f.form, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, isReadOnly: f.isLocked, validationBehavior: "aria", children: [_jsx(FieldLabel, { ...f.labelProps, said: said }), options.length ? (_jsx("div", { ref: box, className: "kui-seg-frame", children: options.map((o) => (_jsx(Segment, { option: o, isTarget: o.value === first }, o.value))) })) : (_jsx("p", { className: "kui-choice-none", children: copy.select.empty })), _jsx(FieldNote, { ...f.noteProps, inset: false })] }));
}
function Segment({ option, isTarget, }) {
    const inputRef = useInputAttrs({ isTarget });
    return (_jsx(Radio, { value: option.value, isDisabled: option.isDisabled, "aria-label": option["aria-label"], inputRef: inputRef, className: "kui-seg-item", children: option.label }));
}
