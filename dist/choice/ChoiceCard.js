"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 선택 카드(명세 30) — 원본 대런 웹 checkout-form.tsx PayChoice(막힌 이유) · 어드민 audience-field.tsx
import { Checkbox as HeroCheckbox, CheckboxGroup as HeroCheckboxGroup, Description, Radio, RadioGroup as HeroRadioGroup, } from "@heroui/react";
import { Check } from "lucide-react";
import { useRef } from "react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { assertField, FieldLabel, FieldNote, saidName, } from "../input/field-parts.js";
import { splitField } from "./choice-field.js";
import { useInputAttrs } from "./input-attrs.js";
import { useControlled } from "./use-controlled.js";
import { useEarlyMany, useEarlyOne } from "./use-early.js";
/** 이유가 있는 비활성 — 포커스는 받되 선택되지 않는다(05 10-14) */
const isBlocked = (o) => Boolean(o.isDisabled && o.disabledReason);
export function ChoiceCard(props) {
    assertField(props, "ChoiceCard");
    if (props.type === "multiple")
        return _jsx(Many, { ...props });
    return _jsx(One, { ...props });
}
const NONE = [];
function One({ options, value, defaultValue = null, onChange, columns = "auto", ...props }) {
    const f = splitField(props);
    // 읽기 전용은 이름에 — NVDA는 라디오 그룹의 읽기 전용을 말하지 않는다(여럿은 체크박스가 말함)
    const readOnly = useCopy().select.readOnly;
    const said = f.isReadOnly && readOnly;
    const [picked, setPicked] = useControlled(value, defaultValue, onChange);
    const first = options.find((o) => !o.isDisabled)?.value;
    // 하이드레이션 전에 누른 카드 — 하이드레이션 직후 받는다(05 20-5). 막힌 카드 · 마감 · 비활성 그룹은 받지 않는다
    const box = useRef(null);
    useEarlyOne(box, picked, setPicked, (v) => !f.isLocked &&
        !f.isDisabled &&
        options.some((o) => o.value === v && !o.isDisabled));
    return (_jsxs(HeroRadioGroup, { ...domProps(f.rest, "choice-card"), ...saidName(f.rest["aria-label"], said), ...f.state, className: "kui-choice-group", value: picked, onChange: (v) => {
            if (!options.some((o) => o.value === v && o.isDisabled))
                setPicked(v);
        }, name: f.name, form: f.form, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, isReadOnly: f.isLocked, validationBehavior: "aria", children: [_jsx(FieldLabel, { ...f.labelProps, said: said }), _jsx(Cards, { options: options, boxRef: box, columns: columns, children: (o) => (_jsx(OneCard, { option: o, isTarget: o.value === first }, o.value)) }), _jsx(FieldNote, { ...f.noteProps, inset: false })] }));
}
function Many({ options, value, defaultValue = NONE, onChange, columns = "auto", ...props }) {
    const f = splitField(props);
    const [picked, setPicked] = useControlled(value, defaultValue, onChange && ((v) => onChange([...v])));
    const first = options.find((o) => !o.isDisabled)?.value;
    const locked = options.filter((o) => o.isDisabled).map((o) => o.value);
    // 하이드레이션 전에 누른 카드 — 하이드레이션 직후 받는다(05 20-5). 막힌 카드 · 마감 · 비활성 그룹은 받지 않는다
    const box = useRef(null);
    useEarlyMany(box, picked, setPicked, (v) => !f.isLocked &&
        !f.isDisabled &&
        options.some((o) => o.value === v && !o.isDisabled));
    return (_jsxs(HeroCheckboxGroup, { ...domProps(f.rest, "choice-card"), ...f.state, className: "kui-choice-group", value: [...picked], onChange: (next) => {
            // 막힌 카드는 켜짐도 꺼짐도 바뀌지 않는다
            if (locked.every((k) => next.includes(k) === picked.includes(k)))
                setPicked(next);
        }, name: f.name, form: f.form, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, isReadOnly: f.isLocked, validationBehavior: "aria", children: [_jsx(FieldLabel, { ...f.labelProps }), _jsx(Cards, { options: options, boxRef: box, columns: columns, children: (o) => (_jsx(ManyCard, { option: o, isTarget: o.value === first }, o.value)) }), _jsx(FieldNote, { ...f.noteProps, inset: false })] }));
}
function Cards({ options, boxRef, columns, children, }) {
    const copy = useCopy();
    return (_jsxs("div", { ref: boxRef, className: "kui-choice-cards", "data-columns": columns, children: [options.map(children), !options.length && (_jsx("p", { className: "kui-choice-none", children: copy.select.empty }))] }));
}
function Inside({ option: o }) {
    return (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-choice-card-ring", "aria-hidden": "true" }), o.icon && (_jsx("span", { className: "kui-choice-card-icon", "aria-hidden": "true", children: o.icon })), _jsxs("span", { className: "kui-choice-card-text", children: [_jsx("span", { className: "kui-choice-card-title", children: o.title }), o.description && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), " ", _jsx("span", { className: "kui-choice-card-desc", children: o.description })] }))] })] }));
}
const Reason = ({ option: o }) => isBlocked(o) ? (_jsx(Description, { className: "kui-choice-card-reason", children: o.disabledReason })) : null;
function OneCard({ option, isTarget, }) {
    const blocked = isBlocked(option);
    const inputRef = useInputAttrs({ isTarget, isBlocked: blocked });
    return (_jsxs(Radio, { value: option.value, isDisabled: option.isDisabled && !blocked, inputRef: inputRef, "data-blocked": blocked || undefined, className: "kui-choice-card", children: [_jsxs(Radio.Content, { className: "kui-choice-card-body", children: [_jsx(Inside, { option: option }), _jsx(Radio.Control, { className: "kui-choice-card-mark", "data-kind": "radio", children: _jsx(Check, { size: 12, strokeWidth: 2.5, "aria-hidden": "true" }) })] }), _jsx(Reason, { option: option })] }));
}
function ManyCard({ option, isTarget, }) {
    const blocked = isBlocked(option);
    const inputRef = useInputAttrs({ isTarget, isBlocked: blocked });
    return (_jsxs(HeroCheckbox, { value: option.value, validationBehavior: "aria", isDisabled: option.isDisabled && !blocked, inputRef: inputRef, "data-blocked": blocked || undefined, className: "kui-choice-card", children: [_jsxs(HeroCheckbox.Content, { className: "kui-choice-card-body", children: [_jsx(Inside, { option: option }), _jsx(HeroCheckbox.Control, { className: "kui-choice-card-mark", "data-kind": "check", children: _jsx(Check, { size: 12, strokeWidth: 2.5, "aria-hidden": "true" }) })] }), _jsx(Reason, { option: option })] }));
}
