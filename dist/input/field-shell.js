"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 텍스트 필드의 템플릿 — 13 Field · 14 TextArea · 15 AmountInput · 24 PasswordField가 함께 쓴다(명세 20의 섹션 0). 밖으로 내보내지 않는다
import { TextField } from "@heroui/react";
import { useEffect, useId, useRef, } from "react";
import { domProps } from "../core/dom-props.js";
import { CharacterCount, isOverCount, } from "./CharacterCount.js";
import { FieldLabel, FieldNote, assertField, fieldState, isFieldInvalid, } from "./field-parts.js";
import { useFieldLive } from "./use-field-live.js";
/** 앱이 준 ref를 채운다 */
export function setRef(ref, el) {
    if (typeof ref === "function")
        ref(el);
    else if (ref)
        ref.current = el;
}
// 이름과 설명은 루트가 아니라 입력에 걸린다
const LABELLING = ["aria-label", "aria-labelledby", "aria-describedby"];
export const rootDomProps = (rest, slot) => Object.fromEntries(Object.entries(domProps(rest, slot)).filter(([k]) => !LABELLING.includes(k)));
export function FieldShell({ slot, field, controlRef, ownError, type, inputMode, prefixText, prefixId, suffixId, hidesName, children, after, label, description, errorMessage, warningMessage, isRequired = false, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled = false, isReadOnly = false, isPending = false, name, form, autoComplete, showCount, countMax, maxLength, countBy, onBlur, onFocus, autoFocus, width = "full", id, ...rest }) {
    const ariaLabel = rest["aria-label"];
    assertField({ label, "aria-label": ariaLabel, isRequired, isOptional }, slot);
    const uid = useId();
    const noteId = `${uid}-note`;
    const countId = `${uid}-count`;
    const rootRef = useRef(null);
    const over = isOverCount(field.text, {
        showCount,
        countMax,
        maxLength,
        countBy,
    });
    // 안쪽 넘침이 앱의 오류보다 앞선다(05 20-29)
    const error = ownError ?? (over ? undefined : errorMessage);
    const isInvalid = over || isFieldInvalid({ isInvalid: invalidProp, errorMessage: error });
    const { live, say } = useFieldLive(rootRef, noteId, Boolean(error));
    useEffect(() => {
        if (!autoFocus)
            return;
        // 다이얼로그가 열리며 바로 포커스를 주면 react-aria가 렌더 중 flushSync를 호출한다(대런 form-fields.tsx:195-201)
        const raf = requestAnimationFrame(() => controlRef.current?.focus());
        return () => cancelAnimationFrame(raf);
    }, [autoFocus, controlRef]);
    const hasNote = Boolean(error || (warningMessage && !isInvalid) || description);
    const describedBy = [
        suffixId,
        hasNote && !over && noteId,
        showCount && countId,
        rest["aria-describedby"],
    ]
        .filter(Boolean)
        .join(" ") || undefined;
    const named = label
        ? { "aria-labelledby": prefixId }
        : { "aria-label": prefixText ? `${prefixText} ${ariaLabel}` : ariaLabel };
    const root = rootDomProps(rest, slot);
    return (_jsxs(TextField, { ...named, "aria-describedby": describedBy, ...fieldState({
            isInvalid,
            warningMessage,
            isReadOnly,
            isDisabled,
            isRequired,
            isPending,
        }), ref: rootRef, className: "kui-field", value: field.text, onChange: field.change, ...field.composition, type: type, inputMode: inputMode, maxLength: field.nativeMaxLength, name: hidesName ? undefined : name, form: form, autoComplete: autoComplete, isRequired: isRequired, isDisabled: isDisabled, isReadOnly: isReadOnly || isPending, isInvalid: isInvalid, validationBehavior: "aria", onBlur: onBlur, onFocus: onFocus, render: (p) => (_jsx("div", { ...p, ...root, id: id, "data-width": width === "full" ? undefined : width })), children: [_jsx(FieldLabel, { label: label, isRequired: isRequired, isOptional: isOptional, hideRequiredMark: hideRequiredMark }), children, _jsx(FieldNote, { id: noteId, description: description, errorMessage: error, warningMessage: warningMessage, isInvalid: isInvalid, isHidden: over, isDisabled: isDisabled, count: showCount ? (_jsx(CharacterCount, { id: countId, text: field.text, countMax: countMax, maxLength: maxLength, countBy: countBy, say: say })) : undefined }), after, _jsx(FieldLive, { children: live })] }));
}
/** 늘 있는 라이브 리전 */
export function FieldLive({ children }) {
    return (_jsx("span", { className: "kui-sr-only", "aria-live": "polite", "data-field-live": "", children: children }));
}
