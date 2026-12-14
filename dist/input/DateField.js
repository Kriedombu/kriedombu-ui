"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 날짜 입력(명세 17) — 세그먼트(년 · 월 · 일), withCalendar면 달력 패널
//  - 중복 id: react-aria DateField의 GroupContext를 HeroUI DateField.Group과 그 안 DateInput이 둘 다 읽는다 — 달력 없는 형태의 바깥 상자는 평범한 div
//  - 보이는 형식 2026.11.25 · 값은 ISO 글. 일부만 채운 값 · 하이드레이션 전 잠금 · 낼 때의 오류는 segment-field.tsx
import { endOfWeek, isSameDay, startOfWeek, today, } from "@internationalized/date";
import { Calendar, DateField as HeroDateField, DatePicker as HeroDatePicker, } from "@heroui/react";
import { Calendar as CalendarIcon } from "lucide-react";
import { useContext, useId, useRef, useState } from "react";
import { CalendarStateContext, Group, useLocale, } from "react-aria-components";
import { useTimeZone } from "../behavior/aria-router.js";
import { useCopy } from "../copy/copy-context.js";
import { useScopeAttrs } from "../core/scope.js";
import { dateText, readDate } from "./date-text.js";
import { assertField, FieldLabel, FieldNote, fieldState, isFieldInvalid, saidName, } from "./field-parts.js";
import { FieldLive, rootDomProps } from "./field-shell.js";
import { SegmentInput, useSegmentValue } from "./segment-field.js";
import { useFieldLive } from "./use-field-live.js";
/** Home · End는 주의 처음 · 끝(APG · 명세 17) — react-aria 1.21.1은 달의 처음 · 끝으로 간다(실측) */
function WeekKeys({ children }) {
    const state = useContext(CalendarStateContext);
    const { locale } = useLocale();
    return (_jsx("div", { className: "kui-calendar-keys", onKeyDownCapture: (e) => {
            if (!state ||
                (e.key !== "Home" && e.key !== "End") ||
                e.shiftKey ||
                e.altKey ||
                e.ctrlKey ||
                e.metaKey)
                return;
            e.preventDefault();
            e.stopPropagation();
            const d = state.focusedDate;
            state.setFocusedDate(e.key === "Home" ? startOfWeek(d, locale) : endOfWeek(d, locale));
        }, children: children }));
}
/** 달력 — 오늘은 앱의 시간대 기준(테두리), 선택한 날은 선택한 칩과 같은 형태 */
function CalendarPanel({ min, max, now, hasValue, }) {
    const copy = useCopy().date;
    return (_jsxs(Calendar, { className: "kui-calendar", minValue: readDate(min) ?? undefined, maxValue: readDate(max) ?? undefined, 
        // 첫 달 = 값 → 오늘 → 범위 안 첫 달(05 20-18)
        defaultFocusedValue: hasValue ? undefined : now, children: [_jsxs(Calendar.Header, { children: [_jsx(Calendar.NavButton, { slot: "previous", className: "kui-calendar-nav" }), _jsx(Calendar.Heading, { className: "kui-calendar-title" }), _jsx(Calendar.NavButton, { slot: "next", className: "kui-calendar-nav" })] }), _jsx(WeekKeys, { children: _jsxs(Calendar.Grid, { children: [_jsx(Calendar.GridHeader, { children: (d) => (_jsx(Calendar.HeaderCell, { className: "kui-calendar-day", children: d })) }), _jsx(Calendar.GridBody, { children: (d) => (_jsx(Calendar.Cell, { date: d, className: "kui-calendar-cell", render: (p) => {
                                    // react-aria의 오늘은 기기 시간대 — 앱의 시간대와 다르면 표시와 읽는 글을 함께 바꾼다
                                    const mine = isSameDay(d, now);
                                    const theirs = "data-today" in p && Boolean(p["data-today"]);
                                    const label = p["aria-label"] ?? "";
                                    return (_jsx("div", { ...p, "data-today": mine ? "true" : undefined, "aria-label": mine === theirs
                                            ? label
                                            : mine
                                                ? `${copy.today}, ${label}`
                                                : label.replace(/^[^,]*, /, "") }));
                                } })) })] }) })] }));
}
export function DateField({ label, description, errorMessage, warningMessage, isRequired = false, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled = false, isReadOnly = false, isPending = false, name, form, autoComplete, value, defaultValue = "", onChange, onBlur, withCalendar = false, minValue, maxValue, id, ...rest }) {
    const copy = useCopy().date;
    // 읽기 전용은 이름에 — NVDA는 날짜 세그먼트(값조절기)의 읽기 전용을 말하지 않는다
    const readOnly = useCopy().select.readOnly;
    const said = isReadOnly && readOnly;
    const scope = useScopeAttrs();
    const ariaLabel = rest["aria-label"];
    assertField({ label, "aria-label": ariaLabel, isRequired, isOptional }, "DateField");
    const noteId = `${useId()}-note`;
    const rootRef = useRef(null);
    const [isOpen, setOpen] = useState(false);
    const zone = useTimeZone();
    const [now, setNow] = useState(null);
    const isOutside = (v) => {
        const d = readDate(v);
        const lo = readDate(minValue);
        const hi = readDate(maxValue);
        return Boolean(d && ((lo && d.compare(lo) < 0) || (hi && d.compare(hi) > 0)));
    };
    const { ready, inner, setInner, text, onStatus, isIncomplete, isOutOfRange, onFocus, onBlur: onLeave, } = useSegmentValue({
        value,
        defaultValue,
        read: readDate,
        write: (d) => d.toString(),
        isOutside,
        onChange,
        form,
        rootRef,
    });
    const min = dateText(minValue) || undefined;
    const max = dateText(maxValue) || undefined;
    const own = isIncomplete
        ? copy.incomplete
        : isOutOfRange
            ? copy.outOfRange(min, max)
            : undefined;
    const error = own ?? errorMessage;
    const help = description === undefined && (min || max)
        ? copy.range(min, max)
        : description;
    const isInvalid = isFieldInvalid({
        isInvalid: invalidProp,
        errorMessage: error,
    });
    const { live } = useFieldLive(rootRef, noteId, Boolean(error));
    const hasNote = Boolean(error || (warningMessage && !isInvalid) || help);
    const locked = isReadOnly || isPending || !ready;
    const root = rootDomProps(rest, "date-field");
    const common = {
        "aria-label": ariaLabel,
        ...saidName(ariaLabel, said),
        "aria-labelledby": rest["aria-labelledby"],
        "aria-describedby": [hasNote && noteId, rest["aria-describedby"]].filter(Boolean).join(" ") ||
            undefined,
        ...fieldState({
            isInvalid,
            warningMessage,
            isReadOnly,
            isDisabled,
            isRequired,
            // 하이드레이션 전에는 세그먼트를 잠근다(05 20-5) — 모양은 그대로
            isPending: isPending || !ready,
        }),
        ref: rootRef,
        className: "kui-field kui-date",
        value: inner,
        onChange: setInner,
        granularity: "day",
        shouldForceLeadingZeros: true,
        isRequired,
        isDisabled,
        isReadOnly: locked,
        isInvalid,
        validationBehavior: "aria",
        autoComplete,
        onFocus,
        onBlur: () => {
            onLeave();
            onBlur?.();
        },
    };
    const head = (_jsx(FieldLabel, { label: label, said: said, isRequired: isRequired, isOptional: isOptional, hideRequiredMark: hideRequiredMark }));
    const input = _jsx(SegmentInput, { onStatus: onStatus });
    const foot = (_jsxs(_Fragment, { children: [_jsx(FieldNote, { id: noteId, description: help, errorMessage: error, warningMessage: warningMessage, isInvalid: isInvalid, isDisabled: isDisabled }), name && (_jsx("input", { type: "hidden", name: name, form: form, value: text, disabled: isDisabled })), _jsx(FieldLive, { children: live })] }));
    const draw = (p) => (_jsx("div", { ...p, ...root, id: id }));
    if (!withCalendar)
        return (_jsxs(HeroDateField, { ...common, render: draw, children: [head, _jsx(DateBox, { children: input }), foot] }));
    return (_jsxs(HeroDatePicker, { ...common, render: draw, 
        // 읽기 전용에서는 Alt+아래로도 열리지 않는다(05 20-20)
        isOpen: isOpen && !locked && !isDisabled, onOpenChange: (next) => {
            // 자정을 넘기면 다시 열 때 오늘이 바뀐다
            if (next)
                setNow(today(zone));
            setOpen(next);
        }, children: [head, _jsxs(Group, { className: "kui-box kui-date-box", children: [input, _jsx(HeroDatePicker.Trigger, { "aria-label": copy.openCalendar, className: "kui-date-trigger", children: _jsx(CalendarIcon, { size: 16, "aria-hidden": "true" }) })] }), foot, _jsx(HeroDatePicker.Popover, { ...scope, className: "kui-popover kui-date-popover", children: now && (_jsx(CalendarPanel, { min: minValue, max: maxValue, now: now, hasValue: inner !== null })) })] }));
}
/** 달력 없는 형태의 상자 — Group이 아니라 div */
function DateBox({ children }) {
    return _jsx("div", { className: "kui-box kui-date-box", children: children });
}
