"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 선택 칸의 공통 — 하나(31)와 여럿(33)이 함께 쓴다. 원본 대런 어드민 form-fields.tsx SelectInput · 웹 list-filters.tsx FilterSelect
import { ListBox, Select as HeroSelect } from "@heroui/react";
import { Check } from "lucide-react";
import { useContext, useRef, useState } from "react";
import { SelectStateContext } from "react-aria-components";
import { flushSync } from "react-dom";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
import { FieldLabel, FieldNote, } from "../input/field-parts.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { splitField } from "./choice-field.js";
import { useCut } from "./use-cut.js";
/** 「정하지 않음」 줄의 열쇠 — 폼에는 빈 글로 나간다 */
export const EMPTY_KEY = "";
export function SelectBase({ slot, mode, field, options, emptyOption, keys, onKeys, text, placeholder, width = "full", }) {
    const copy = useCopy();
    const scope = useScopeAttrs();
    const f = splitField(field);
    const trigger = useRef(null);
    const [isOpen, setOpen] = useState(false);
    const [first] = useState(keys);
    const shown = text || placeholder || copy.select.placeholder;
    const [cutRef, isCut] = useCut(shown);
    // 단추 역할에는 aria-required · aria-readonly를 쓸 수 없어(axe aria-allowed-attr) 이름에 넣는다(05 정-18)
    const said = [
        f.isRequired && copy.select.required,
        f.isReadOnly && copy.select.readOnly,
    ]
        .filter(Boolean)
        .join(" ");
    const label = f.label && said ? _jsx(SaidLabel, { said: said, children: f.label }) : f.label;
    const dom = domProps(f.rest);
    const aria = dom["aria-label"];
    return (_jsxs(HeroSelect, { ...dom, ...f.state, ...(aria && said ? { "aria-label": `${String(aria)} ${said}` } : {}), "data-slot": slot, "data-width": width, className: "kui-select", selectionMode: mode, value: keys, 
        // 폼을 처음 값으로 되돌릴 때 쓰는 값 — 여럿이면 react-aria가 빈 목록으로 본다
        defaultValue: first, onChange: (k) => {
            if (!f.isLocked)
                onKeys(k);
        }, placeholder: shown, isOpen: isOpen && !f.isLocked, onOpenChange: setOpen, allowsEmptyCollection: true, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, name: f.name, form: f.form, autoComplete: f.autoComplete, validationBehavior: "aria", children: [_jsx(FieldLabel, { ...f.labelProps, label: label }), _jsx(Tooltip, { content: shown, describes: false, isDisabled: !isCut || isOpen, children: _jsxs(HeroSelect.Trigger, { ref: trigger, "data-focus-target": "", className: "kui-select-trigger", children: [_jsx(HeroSelect.Value, { className: "kui-select-value", children: () => (_jsx("span", { ref: cutRef, className: "kui-select-text", "data-empty": text ? undefined : "", children: shown })) }), _jsx(HeroSelect.Indicator, { className: "kui-select-arrow" })] }) }), _jsx(FieldNote, { ...f.noteProps }), _jsx(HeroSelect.Popover, { ...scope, className: "kui-list-panel", children: _jsx(TabOut, { trigger: trigger, children: _jsxs(ListBox, { className: "kui-list", renderEmptyState: EmptyLine, children: [emptyOption && (_jsx(OptionLine, { value: EMPTY_KEY, text: emptyOption, children: emptyOption })), options.map((o) => (_jsx(OptionLine, { value: o.value, text: o.label, isDisabled: o.isDisabled, children: o.label }, o.value)))] }) }) })] }));
}
/** 이름표 뒤에 읽기만 하는 글 */
function SaidLabel({ children, said }) {
    return (_jsxs(_Fragment, { children: [children, _jsxs("span", { className: "kui-sr-only", children: [" ", said] })] }));
}
/** 펼친 목록의 빈 글 */
export const EmptyLine = () => _jsx(EmptyText, {});
function EmptyText({ children }) {
    const copy = useCopy();
    return _jsx("p", { className: "kui-list-none", children: children ?? copy.select.empty });
}
/** 목록 한 줄 — 선택한 줄은 오른쪽 체크만 */
export function OptionLine({ value, text, isDisabled, children, }) {
    return (_jsxs(ListBox.Item, { id: value, textValue: text, isDisabled: isDisabled, className: "kui-option", children: [_jsx("span", { className: "kui-option-text", children: children }), _jsx(Check, { className: "kui-option-check", size: 16, "aria-hidden": "true" })] }));
}
/** Tab은 판을 닫고 다음 칸으로 — react-aria는 판 안에 초점을 가둔다(05 10-20) */
function TabOut({ trigger, children, }) {
    const state = useContext(SelectStateContext);
    return (_jsx("div", { className: "kui-list-wrap", onKeyDownCapture: (e) => {
            if (e.key !== "Tab" || !state)
                return;
            e.stopPropagation();
            flushSync(() => state.close());
            // 연 단추에서 브라우저의 Tab이 이어진다
            trigger.current?.focus();
        }, children: children }));
}
