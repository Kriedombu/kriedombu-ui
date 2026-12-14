"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 체크박스와 그룹(명세 28) — 원본 대런 어드민 form-fields.tsx ChecksInput · 웹 checkout-form.tsx 모두 동의
import { Checkbox as HeroCheckbox, CheckboxGroup as HeroCheckboxGroup, } from "@heroui/react";
import { useRef } from "react";
import { useCopy } from "../copy/copy-context.js";
import { cx } from "../core/cx.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { assertField, FieldLabel, FieldNote, SaidLabel, } from "../input/field-parts.js";
import { splitField, } from "./choice-field.js";
import { useInputAttrs } from "./input-attrs.js";
import { useControlled } from "./use-controlled.js";
import { useEarlyChecked, useEarlyMany } from "./use-early.js";
function Box() {
    return (_jsx(HeroCheckbox.Control, { className: "kui-choice-box", "data-kind": "check", children: _jsx(HeroCheckbox.Indicator, { className: "kui-choice-tick" }) }));
}
export function Checkbox({ children, isSelected, defaultSelected = false, onChange, isIndeterminate = false, value, autoFocus, ...props }) {
    const f = splitField(props);
    const [on, setOn] = useControlled(isSelected, defaultSelected, onChange);
    const inputRef = useInputAttrs({ isTarget: true });
    // 하이드레이션 전에 누른 값 — 붙은 직후 받는다(05 20-5 · 105 useReady와 같은 약속). 서버 그림과 다르면 onChange 한 번. 마감 · 비활성은 받지 않는다
    useEarlyChecked(inputRef, on, setOn, isIndeterminate || f.isLocked || Boolean(f.isDisabled));
    return (_jsxs(HeroCheckbox, { ...domProps(f.rest, "checkbox"), ...f.state, className: "kui-choice kui-choice-alone", inputRef: inputRef, 
        // 일부 켜짐을 누르면 늘 켜짐(05 10-13)
        isSelected: isIndeterminate ? false : on, onChange: (v) => {
            if (isIndeterminate && on)
                onChange?.(true);
            else
                setOn(v);
        }, isIndeterminate: isIndeterminate, value: value, name: f.name, form: f.form, autoFocus: autoFocus, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, isReadOnly: f.isLocked, validationBehavior: "aria", children: [_jsxs(HeroCheckbox.Content, { className: "kui-choice-row", children: [_jsx(Box, {}), _jsx("span", { className: "kui-choice-text", children: children })] }), _jsx(FieldNote, { ...f.noteProps, inset: false })] }));
}
const NONE = [];
export function CheckboxGroup({ options, value, defaultValue = NONE, onChange, columns = 1, ...props }) {
    assertField(props, "CheckboxGroup");
    const copy = useCopy();
    const f = splitField(props);
    const [picked, setPicked] = useControlled(value, defaultValue, onChange && ((v) => onChange([...v])));
    const first = options.find((o) => !o.isDisabled)?.value;
    // 하이드레이션 전에 누른 보기 — 하이드레이션 직후 받는다(05 20-5). 보기의 차례대로. 막힌 보기 · 마감 · 비활성 그룹은 받지 않는다
    const box = useRef(null);
    useEarlyMany(box, picked, setPicked, (v) => !f.isLocked &&
        !f.isDisabled &&
        options.some((o) => o.value === v && !o.isDisabled));
    return (_jsxs(HeroCheckboxGroup, { ...domProps(f.rest, "checkbox-group"), ...f.state, className: cx("kui-choice-group", columns === 2 && "kui-choice-wide"), value: [...picked], onChange: setPicked, name: f.name, form: f.form, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, isReadOnly: f.isLocked, validationBehavior: "aria", ...(f.isRequired && f.rest["aria-label"]
            ? {
                "aria-label": `${String(f.rest["aria-label"])} ${copy.select.required}`,
            }
            : {}), children: [_jsx(FieldLabel, { ...f.labelProps, label: f.isRequired && f.labelProps.label ? (_jsx(SaidLabel, { said: copy.select.required, children: f.labelProps.label })) : (f.labelProps.label) }), _jsxs("div", { ref: box, className: "kui-choice-options", "data-columns": columns, children: [options.map((o) => (_jsx(CheckOption, { option: o, isTarget: o.value === first }, o.value))), !options.length && (_jsx("p", { className: "kui-choice-none", children: copy.select.empty }))] }), _jsx(FieldNote, { ...f.noteProps, inset: false })] }));
}
function CheckOption({ option, isTarget, }) {
    const inputRef = useInputAttrs({ isTarget });
    return (_jsx(HeroCheckbox, { value: option.value, isDisabled: option.isDisabled, 
        // 그룹에 준 것을 낱개가 물려받지 않는다(1.21.1) — 없으면 브라우저 기본 검증 메시지가 뜨고 aria-required가 빠진다
        validationBehavior: "aria", 
        // 필수는 그룹 이름이 말한다 — 낱개가 그룹의 isRequired를 물려받지 않게
        isRequired: false, inputRef: inputRef, className: "kui-choice", children: _jsxs(HeroCheckbox.Content, { className: "kui-choice-row", children: [_jsx(Box, {}), _jsxs("span", { className: "kui-choice-text", children: [_jsx("span", { children: option.label }), option.help && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-choice-help", children: option.help })] }))] })] }) }));
}
