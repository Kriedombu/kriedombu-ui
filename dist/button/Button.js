"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Button as HeroButton } from "@heroui/react";
import { useFormStatus } from "react-dom";
import { useFormGate } from "../behavior/form-gate.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { buttonAttrs } from "./attrs.js";
import { BusyDot } from "./BusyMark.js";
import { useGroupItem } from "./group.js";
import { StableLabel } from "./StableLabel.js";
export function Button({ children, variant = "primary", tone, size = "md", fullWidth = false, isPending: ownPending, pendingLabel, showPendingLabel = false, spinnerPlacement = "start", labels, startIcon, endIcon, type, name, value, form, formAction, isDisabled: ownDisabled, onPress, autoFocus, slot, ref, ...rest }) {
    // 제출 단추는 폼의 함수 action이 도는 동안 스스로 처리 중(useFormStatus — 앱이 isPending을 넘기지 않아도 · 결정 198 ③)
    const formPending = useFormStatus().pending && type === "submit";
    // 붙기 전 제출을 막는 FormFrame 안의 제출 단추 — 모양 그대로 aria-disabled(05 「105」 · 흐리지 않음 data-gate)
    const gated = useFormGate() && type === "submit";
    const { isPending, isDisabled } = useGroupItem({
        isPending: ownPending || formPending,
        isDisabled: ownDisabled,
    });
    const copy = useCopy();
    const busy = pendingLabel ?? copy.button.pending;
    // 처리 중 글 — 도는 표시(16)를 글 앞(start) 또는 뒤(end)에 나란히(사이 = 아이콘 ↔ 글 · 명세 50 나 · 견본.jsx 63 · W2 D2 1). 폭을 잡는 겹친 글에는 같은 자리에 같은 크기의 빈 자리
    const atEnd = spinnerPlacement === "end";
    const shown = showPendingLabel && isPending ? (_jsxs("span", { className: "kui-icon-label", children: [!atEnd && _jsx(BusyDot, {}), _jsx("span", { className: "kui-label", children: busy }), atEnd && _jsx(BusyDot, {})] })) : (children);
    const all = [
        ...(labels ?? []),
        ...(showPendingLabel
            ? [
                children,
                _jsxs("span", { className: "kui-icon-label", children: [!atEnd && _jsx("span", { className: "kui-busy-slot" }), _jsx("span", { className: "kui-label", children: busy }), atEnd && _jsx("span", { className: "kui-busy-slot" })] }, "busy"),
            ]
            : []),
    ];
    const button = (_jsxs(HeroButton, { ...domProps(rest, "button"), ...buttonAttrs({ variant, tone, size, fullWidth }), "data-pending-label": showPendingLabel ? "" : undefined, ...(gated ? { "aria-disabled": true, "data-gate": "" } : {}), ref: ref, className: "kui-button", type: type, name: name, value: value, form: form, formAction: formAction, isDisabled: isDisabled, isPending: isPending, onPress: onPress, autoFocus: autoFocus, slot: slot, children: [startIcon && (_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: startIcon })), _jsx(StableLabel, { labels: all, children: shown }), endIcon && (_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: endIcon })), isPending && !showPendingLabel && (_jsxs(_Fragment, { children: [_jsx(BusyDot, {}), _jsx("span", { className: "kui-sr-only", children: busy })] }))] }));
    // react-aria는 처리 중인 제출 단추를 type="button"으로 바꾼다 — 칸이 하나인 폼은 그래도 Enter로 제출된다(HTML 암묵 제출).
    // 꺼진 제출 단추가 폼의 기본 단추면 막힌다.
    // 나무 꼴은 늘 같게 둔다 — 처리 중에 꼴이 바뀌면 단추가 다시 붙어 초점이 body로 빠진다(파이어폭스 · 창 57에서 잼)
    return (_jsxs(_Fragment, { children: [isPending && type === "submit" && (_jsx("button", { type: "submit", form: form, disabled: true, hidden: true })), button] }));
}
