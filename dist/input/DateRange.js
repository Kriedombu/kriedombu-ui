"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 기간 선택(명세 18) — 날짜 칸 둘 + 묶음 오류 한 자리. 앞뒤가 바뀐 것은 앱이 판정해 errorMessage로
import { useEffect, useId, useRef, useState } from "react";
import { useCopy } from "../copy/copy-context.js";
import { dateText } from "./date-text.js";
import { DateField } from "./DateField.js";
import { FieldNote, fieldState, isFieldInvalid, } from "./field-parts.js";
import { rootDomProps } from "./field-shell.js";
const EMPTY = { from: "", to: "" };
export function DateRange({ label, showLabel = false, value, defaultValue = EMPTY, onChange, name, form, withCalendar, minValue, maxValue, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled = false, isReadOnly, isPending, onKeyDown, id, ...rest }) {
    const { dateRange: copy, date } = useCopy();
    const uid = useId();
    const noteId = `${uid}-note`;
    const labelId = `${uid}-label`;
    const [own, setOwn] = useState(defaultValue);
    const range = value ?? own;
    const isInvalid = isFieldInvalid({ isInvalid: invalidProp, errorMessage });
    const min = dateText(minValue) || undefined;
    const max = dateText(maxValue) || undefined;
    const help = description === undefined && (min || max)
        ? date.range(min, max)
        : description;
    const hasNote = Boolean(errorMessage || (warningMessage && !isInvalid) || help);
    // 두 칸이 같은 때 알려도(폼 초기화) 앞의 것을 잃지 않게
    const latest = useRef(range);
    useEffect(() => {
        latest.current = range;
    });
    const set = (part) => {
        const next = { ...latest.current, ...part };
        latest.current = next;
        setOwn(next);
        onChange?.(next);
    };
    const common = {
        isRequired,
        isOptional,
        hideRequiredMark,
        isInvalid,
        isDisabled,
        isReadOnly,
        isPending,
        form,
        withCalendar,
        minValue,
        maxValue,
        // 기간 제한 · 도움말은 묶음 아래 한 자리에
        description: null,
        warningMessage: undefined,
        "aria-describedby": hasNote ? noteId : undefined,
    };
    return (_jsxs("div", { ...rootDomProps(rest), id: id, role: "group", "aria-label": showLabel ? undefined : label, "aria-labelledby": showLabel ? labelId : undefined, "data-slot": "date-range", className: "kui-date-range", 
        // react-aria는 구획의 글쇠 사건을 위로 넘기지 않는다(1.21.1 실측) — 내려가는 길에서 앱에 알린다. 달력 판(포털)의 글쇠는 넘기지 않는다
        onKeyDownCapture: (e) => {
            if (e.currentTarget.contains(e.target))
                onKeyDown?.(e);
        }, ...fieldState({
            isInvalid,
            warningMessage,
            isReadOnly,
            isDisabled,
            isRequired,
            isPending,
        }), children: [showLabel && (_jsx("span", { id: labelId, className: "kui-field-label", children: label })), _jsxs("div", { className: "kui-date-range-row", children: [_jsx(DateField, { ...common, label: copy.from, name: name && `${name}From`, value: range.from, onChange: (from) => set({ from }) }), _jsx(DateField, { ...common, label: copy.to, name: name && `${name}To`, value: range.to, onChange: (to) => set({ to }) })] }), _jsx(FieldNote, { id: noteId, description: help, errorMessage: errorMessage, warningMessage: warningMessage, isInvalid: isInvalid, isDisabled: isDisabled })] }));
}
