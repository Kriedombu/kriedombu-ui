"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 라디오 그룹(명세 29) — 원본 대런 어드민 form-fields.tsx ChoiceInput
import { Radio, RadioGroup as HeroRadioGroup } from "@heroui/react";
import { useRef } from "react";
import { useCopy } from "../copy/copy-context.js";
import { cx } from "../core/cx.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { assertField, FieldLabel, FieldNote, saidName, } from "../input/field-parts.js";
import { splitField, } from "./choice-field.js";
import { useInputAttrs } from "./input-attrs.js";
import { useControlled } from "./use-controlled.js";
import { useEarlyOne } from "./use-early.js";
export function RadioGroup({ options, value, defaultValue = null, onChange, orientation = "vertical", columns = 1, ...props }) {
    assertField(props, "RadioGroup");
    const copy = useCopy();
    const f = splitField(props);
    // 읽기 전용은 이름에 — NVDA는 라디오 그룹의 읽기 전용을 말하지 않는다
    const said = f.isReadOnly && copy.select.readOnly;
    const [picked, setPicked] = useControlled(value, defaultValue, onChange);
    const first = options.find((o) => !o.isDisabled)?.value;
    // 하이드레이션 전에 누른 보기 — 하이드레이션 직후 받는다(05 20-5). 막힌 보기 · 마감 · 비활성 그룹은 받지 않는다
    const box = useRef(null);
    useEarlyOne(box, picked, setPicked, (v) => !f.isLocked &&
        !f.isDisabled &&
        options.some((o) => o.value === v && !o.isDisabled));
    return (_jsxs(HeroRadioGroup, { ...domProps(f.rest, "radio-group"), ...saidName(f.rest["aria-label"], said), ...f.state, className: cx("kui-choice-group", columns === 2 && "kui-choice-wide"), value: picked, onChange: setPicked, orientation: orientation, name: f.name, form: f.form, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, isReadOnly: f.isLocked, validationBehavior: "aria", children: [_jsx(FieldLabel, { ...f.labelProps, said: said }), _jsxs("div", { ref: box, className: "kui-choice-options", "data-columns": columns, "data-flow": orientation, children: [options.map((o) => (_jsx(RadioOption, { option: o, isTarget: o.value === first }, o.value))), !options.length && (_jsx("p", { className: "kui-choice-none", children: copy.select.empty }))] }), _jsx(FieldNote, { ...f.noteProps, inset: false })] }));
}
function RadioOption({ option, isTarget, }) {
    const inputRef = useInputAttrs({ isTarget });
    return (_jsx(Radio, { value: option.value, isDisabled: option.isDisabled, inputRef: inputRef, className: "kui-choice", children: _jsxs(Radio.Content, { className: "kui-choice-row", children: [_jsx(Radio.Control, { className: "kui-choice-box", "data-kind": "radio", children: _jsx(Radio.Indicator, { className: "kui-choice-dot" }) }), _jsxs("span", { className: "kui-choice-text", children: [_jsx("span", { children: option.label }), option.help && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-choice-help", children: option.help })] }))] })] }) }));
}
