"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 스위치(명세 34) — 누르는 즉시 적용되는 설정. 대런에 컴포넌트가 없어 HeroUI에서 시작한다
import { Description, Switch as HeroSwitch } from "@heroui/react";
import { domProps } from "../core/dom-props.js";
import { useInputAttrs } from "./input-attrs.js";
import { useControlled } from "./use-controlled.js";
import { useEarlyChecked } from "./use-early.js";
export function Switch({ children, isSelected, defaultSelected = false, onChange, description, isDisabled, isReadOnly, isPending, name, form, value, ...rest }) {
    // 보이는 글이 없으면(표 셀 안) 글 칸을 그리지 않는다 — 이름은 aria-label(형이 강제 · 개발 때 한 번 더 막음)
    const hasText = children != null && children !== false && children !== "";
    if (process.env.NODE_ENV !== "production" && !hasText && !rest["aria-label"])
        throw new Error("Switch: 글(children)이나 aria-label이 필요합니다");
    const [on, setOn] = useControlled(isSelected, defaultSelected, onChange);
    const inputRef = useInputAttrs({ isTarget: true });
    // 하이드레이션 전에 누른 값 — 붙은 직후 받는다(05 20-5). 마감(읽기 전용 · 기다림) · 비활성은 받지 않는다
    useEarlyChecked(inputRef, on, setOn, Boolean(isReadOnly || isPending || isDisabled));
    return (_jsxs(HeroSwitch, { ...domProps(rest, "switch"), "data-pending-field": (isPending && !isReadOnly) || undefined, "data-control-only": hasText ? undefined : "", className: "kui-switch", inputRef: inputRef, isSelected: on, onChange: setOn, isDisabled: isDisabled, isReadOnly: isReadOnly || isPending, name: name, form: form, value: value, children: [_jsxs(HeroSwitch.Content, { className: "kui-choice-row kui-switch-row", 
                // 기다리는 동안 눌러도 포커스를 잃지 않는다
                onMouseDown: isPending ? (e) => e.preventDefault() : undefined, children: [_jsx(HeroSwitch.Control, { className: "kui-switch-track", children: _jsx(HeroSwitch.Thumb, { className: "kui-switch-thumb" }) }), hasText && _jsx("span", { className: "kui-choice-text", children: children })] }), description && (_jsx(Description, { className: "kui-choice-help kui-switch-help", "aria-disabled": isDisabled || undefined, children: description }))] }));
}
