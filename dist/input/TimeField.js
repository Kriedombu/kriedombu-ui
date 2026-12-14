"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { TimeField as HeroTimeField } from "@heroui/react";
import { useContext, useId, useRef } from "react";
import { TimeFieldStateContext } from "react-aria-components";
import { useCopy } from "../copy/copy-context.js";
import { readTime, timeText, writeTime } from "./date-text.js";
import { assertField, FieldLabel, FieldNote, fieldState, isFieldInvalid, saidName, } from "./field-parts.js";
import { FieldLive, rootDomProps } from "./field-shell.js";
import { SegmentInput, useSegmentValue } from "./segment-field.js";
import { useFieldLive } from "./use-field-live.js";
/**
 * 필드 옆 「오전 | 오후」 — TimeField 컨텍스트의 세그먼트 상태를 그대로 바꾼다(setSegment — 일부만 친 때도 오전/오후 세그먼트가 채워짐).
 * 폼에 따로 나가지 않게 input이 아닌 button[role=radio]로 그린다(값은 TimeField의 숨은 필드 하나)
 */
function PeriodToggle({ isDisabled, isLocked, said, }) {
    const state = useContext(TimeFieldStateContext);
    const copy = useCopy().time;
    const refs = useRef([]);
    const seg = state?.segments.find((x) => x.type === "dayPeriod");
    if (!state || !seg)
        return null;
    // 세그먼트 값 — 오전 0 · 오후 1(react-stately IncompleteDate의 dayPeriod)
    const picked = seg.isPlaceholder ? null : seg.value === 1 ? 1 : 0;
    const pick = (i) => {
        if (isDisabled || isLocked || i === picked)
            return;
        state.setSegment("dayPeriod", i);
    };
    const onKeyDown = (e, i) => {
        const step = e.key === "ArrowRight" || e.key === "ArrowDown"
            ? 1
            : e.key === "ArrowLeft" || e.key === "ArrowUp"
                ? -1
                : 0;
        if (step) {
            e.preventDefault();
            const n = (i + step + 2) % 2;
            refs.current[n]?.focus();
            pick(n);
        }
        else if (e.key === " ") {
            e.preventDefault();
            pick(i);
        }
    };
    return (_jsx("div", { role: "radiogroup", "aria-label": said ? `${copy.period} ${said}` : copy.period, "aria-disabled": isDisabled || undefined, "aria-readonly": (isLocked && !isDisabled) || undefined, "data-slot": "time-period", "data-disabled": isDisabled ? "true" : undefined, "data-readonly": isLocked && !isDisabled ? "true" : undefined, className: "kui-seg kui-time-period", children: _jsx("div", { className: "kui-seg-frame", children: [copy.am, copy.pm].map((text, i) => (_jsx("button", { ref: (el) => {
                    refs.current[i] = el;
                }, type: "button", role: "radio", "aria-checked": picked === i, tabIndex: (picked ?? 0) === i ? 0 : -1, disabled: isDisabled, "data-selected": picked === i ? "true" : undefined, className: "kui-seg-item", onClick: () => pick(i), onKeyDown: (e) => onKeyDown(e, i), children: text }, i))) }) }));
}
export function TimeField({ label, description, errorMessage, warningMessage, isRequired = false, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled = false, isReadOnly = false, isPending = false, name, form, value, defaultValue = "", onChange, onBlur, minValue, maxValue, hourCycle = 12, id, ...rest }) {
    const copy = useCopy().time;
    // 읽기 전용은 이름에 — NVDA는 시각 조각(값조절기) · 오전 오후 그룹의 읽기 전용을 말하지 않는다
    const readOnly = useCopy().select.readOnly;
    const said = isReadOnly && readOnly;
    const ariaLabel = rest["aria-label"];
    assertField({ label, "aria-label": ariaLabel, isRequired, isOptional }, "TimeField");
    const noteId = `${useId()}-note`;
    const rootRef = useRef(null);
    const isOutside = (v) => {
        const t = readTime(v);
        const lo = readTime(minValue);
        const hi = readTime(maxValue);
        return Boolean(t && ((lo && t.compare(lo) < 0) || (hi && t.compare(hi) > 0)));
    };
    const { ready, inner, setInner, text, onStatus, isIncomplete, isOutOfRange, onFocus, onBlur: onLeave, } = useSegmentValue({
        value,
        defaultValue,
        read: readTime,
        write: (t) => writeTime(t),
        isOutside,
        onChange,
        form,
        rootRef,
    });
    const own = isIncomplete
        ? copy.incomplete
        : isOutOfRange
            ? copy.outOfRange(timeText(minValue) || undefined, timeText(maxValue) || undefined)
            : undefined;
    const error = own ?? errorMessage;
    const isInvalid = isFieldInvalid({
        isInvalid: invalidProp,
        errorMessage: error,
    });
    const { live } = useFieldLive(rootRef, noteId, Boolean(error));
    const hasNote = Boolean(error || (warningMessage && !isInvalid) || description);
    const root = rootDomProps(rest, "time-field");
    return (_jsxs(HeroTimeField, { "aria-label": ariaLabel, ...saidName(ariaLabel, said), "aria-labelledby": rest["aria-labelledby"], "aria-describedby": [hasNote && noteId, rest["aria-describedby"]]
            .filter(Boolean)
            .join(" ") || undefined, ...fieldState({
            isInvalid,
            warningMessage,
            isReadOnly,
            isDisabled,
            isRequired,
            // 하이드레이션 전에는 세그먼트를 잠근다(05 20-5) — 모양은 그대로
            isPending: isPending || !ready,
        }), ref: rootRef, className: "kui-field kui-date", value: inner, onChange: setInner, granularity: "minute", hourCycle: hourCycle, isRequired: isRequired, isDisabled: isDisabled, isReadOnly: isReadOnly || isPending || !ready, isInvalid: isInvalid, validationBehavior: "aria", onFocus: onFocus, onBlur: () => {
            onLeave();
            onBlur?.();
        }, render: (p) => _jsx("div", { ...p, ...root, id: id }), children: [_jsx(FieldLabel, { label: label, said: said, isRequired: isRequired, isOptional: isOptional, hideRequiredMark: hideRequiredMark }), _jsxs("div", { className: "kui-time-row", children: [_jsx("div", { className: "kui-box kui-date-box", children: _jsx(SegmentInput, { onStatus: onStatus }) }), _jsx(PeriodToggle, { isDisabled: isDisabled, isLocked: isReadOnly || isPending || !ready, said: said })] }), _jsx(FieldNote, { id: noteId, description: description, errorMessage: error, warningMessage: warningMessage, isInvalid: isInvalid, isDisabled: isDisabled }), name && (_jsx("input", { type: "hidden", name: name, form: form, value: text, disabled: isDisabled })), _jsx(FieldLive, { children: live })] }));
}
