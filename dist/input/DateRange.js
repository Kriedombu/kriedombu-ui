"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 기간 선택(명세 18) — 날짜 필드 둘 + 그룹 오류 한 위치. 앞뒤가 바뀐 것은 앱이 판정해 errorMessage로
import { useEffect, useId, useRef, useState } from "react";
import { useCopy } from "../copy/copy-context.js";
import { dateText } from "./date-text.js";
import { DateField } from "./DateField.js";
import { FieldNote, fieldState, isFieldInvalid, } from "./field-parts.js";
import { rootDomProps } from "./field-shell.js";
const EMPTY = { from: "", to: "" };
export function DateRange({ label, showLabel = false, value, defaultValue = EMPTY, onChange, name, form, withCalendar, minValue, maxValue, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled = false, isReadOnly, isPending, onKeyDown, width = "full", id, ...rest }) {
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
    // 두 필드가 같은 때 알려도(폼 초기화) 앞의 것을 잃지 않게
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
    // fit(필터 바 · 툴바)은 툴바의 다른 칸처럼 보이는 라벨 없이 — 두 칸 이름은 그대로 읽히고, 사이에 「~」(읽지 않음)
    const fit = width === "fit";
    const named = (text) => fit ? { "aria-label": text } : { label: text };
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
        // 기간 제한 · 도움말은 그룹 아래 한 위치에
        description: null,
        warningMessage: undefined,
        "aria-describedby": hasNote ? noteId : undefined,
    };
    return (_jsxs("div", { ...rootDomProps(rest, "date-range"), id: id, role: "group", "aria-label": showLabel ? undefined : label, "aria-labelledby": showLabel ? labelId : undefined, className: "kui-date-range", "data-width": width === "full" ? undefined : width, 
        // react-aria는 세그먼트의 키 사건을 위로 전달하지 않는다(1.21.1 실측) — 내려가는 길에서 앱에 알린다. 달력 패널(포털)의 키는 전달하지 않는다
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
        }), children: [showLabel && (_jsx("span", { id: labelId, className: "kui-field-label", children: label })), _jsxs("div", { className: "kui-date-range-row", children: [_jsx(DateField, { ...common, ...named(copy.from), name: name && `${name}From`, value: range.from, onChange: (from) => set({ from }) }), fit && (_jsx("span", { className: "kui-date-range-sep", "aria-hidden": "true", children: "~" })), _jsx(DateField, { ...common, ...named(copy.to), name: name && `${name}To`, value: range.to, onChange: (to) => set({ to }) })] }), _jsx(FieldNote, { id: noteId, description: help, errorMessage: errorMessage, warningMessage: warningMessage, isInvalid: isInvalid, isDisabled: isDisabled })] }));
}
