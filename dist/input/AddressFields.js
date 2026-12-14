"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 주소 필드(명세 21) — 우편번호 + 주소(잠긴 필드, 검색으로 채움) + 상세 주소. 대런 웹 address-fields.tsx · postcode-button.tsx
//  - 우편번호 다이얼로그는 앱이 넣는다(패키지는 어떤 서비스도 호출하지 않는다)
//  - 잠긴 필드는 비활성이 아니라 읽기 전용 — 비활성이면 보낼 값에서 빠진다
import { Input } from "@heroui/react";
import { Search } from "lucide-react";
import { useEffect, useRef, useState, } from "react";
import { giveFocusBack } from "../behavior/refocus.js";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { StatusIcon } from "../status/StatusIcon.js";
import { FieldShell, setRef } from "./field-shell.js";
import { useFieldText } from "./use-field-text.js";
import { useRenderState } from "../core/render-state.js";
const EMPTY = { zip: "", address: "", detail: "" };
const NAMES = { zip: "zip", address: "address", detail: "detail" };
/**
 * 앱의 다이얼로그가 사라진 다음 포커스를 한 번 준다 — 다이얼로그 · 앱과 같은 giveFocusBack 한 길(05 「동작」 102 · 56 빼앗지 않음).
 * 기다리는 다이얼로그는 이 필드를 담지 않은 맨 위 다이얼로그(60프레임까지). 연 자리는 react-aria가 돌려줄 수 있는 자리
 */
function afterDialogs(root, opener, target) {
    const open = [
        ...document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
    ].filter((d) => !root || !d.contains(root));
    giveFocusBack({
        overlay: open.at(-1) ?? null,
        target,
        restored: opener instanceof HTMLElement ? opener : null,
    });
}
function AddressInput({ value, onChange, control, inputRef, opens, maxLength, ...common }) {
    const el = useRef(null);
    const field = useFieldText({ value, onChange, inputRef: el, maxLength });
    return (_jsx(FieldShell, { ...common, slot: "field", field: field, controlRef: el, children: _jsx(Input, { ...control, ref: (node) => {
                el.current = node;
                setRef(inputRef, node);
            }, "data-focus-target": "", "data-opens": opens, className: "kui-box kui-input" }) }));
}
export function AddressFields({ value: controlled, defaultValue = EMPTY, onChange, postcode, addressOpensSearch = true, errors = {}, names = NAMES, form, addressLabel, maxLengths, isRequired = true, isDisabled = false, isReadOnly = false, isPending = false, ...rest }) {
    const copy = useCopy().address;
    const [own, setOwn] = useState(defaultValue);
    const value = controlled ?? own;
    const [phase, setPhase] = useState("idle");
    const opening = useRef(false);
    const turn = useRef(0);
    const root = useRef(null);
    const detail = useRef(null);
    const button = useRef(null);
    // 고르면 우편번호 · 주소의 오류를 숨긴다 — 앱이 오류를 거두면 다시 보일 수 있다
    const [hidden, setHidden] = useRenderState({});
    if ((hidden.zip !== undefined && errors.zip !== hidden.zip) ||
        (hidden.address !== undefined && errors.address !== hidden.address))
        setHidden({});
    // 다이얼로그가 떠 있는 동안 적은 상세 주소를 잃지 않게 — 답이 올 때의 값에 더한다
    const latest = useRef({ value, onChange });
    useEffect(() => {
        latest.current = { value, onChange };
    });
    const set = (part) => {
        const next = { ...latest.current.value, ...part };
        latest.current.value = next;
        setOwn(next);
        latest.current.onChange?.(next);
    };
    const failed = phase === "failed";
    const locked = !failed;
    const canOpen = locked && !isDisabled && !isReadOnly && !isPending;
    const find = async () => {
        if (opening.current || !canOpen)
            return;
        opening.current = true;
        setPhase("opening");
        // 늦게 온 답은 마지막에 연 다이얼로그의 것만 받는다
        const mine = ++turn.current;
        const opener = document.activeElement;
        try {
            await postcode.open((zip, address) => {
                if (mine !== turn.current)
                    return;
                turn.current++;
                set({ zip, address });
                setHidden({ zip: errors.zip, address: errors.address });
                afterDialogs(root.current, opener, () => detail.current);
            }, () => {
                if (mine !== turn.current)
                    return;
                turn.current++;
                afterDialogs(root.current, opener, () => button.current);
            });
            setPhase("idle");
        }
        catch {
            setPhase("failed");
        }
        opening.current = false;
    };
    const trigger = canOpen
        ? {
            onClick: () => void find(),
            onKeyDown: (e) => {
                if (e.key !== "Enter" && e.key !== " ")
                    return;
                // Enter가 폼을 내지 않게 · Space가 화면을 내리지 않게
                e.preventDefault();
                void find();
            },
            onFocus: () => postcode.preload?.(),
            // 누르면 검색 다이얼로그가 열린다고 알린다(ARIA 1.2 textbox의 aria-haspopup)
            "aria-haspopup": "dialog",
        }
        : undefined;
    const common = { form, isDisabled, isPending, isRequired };
    const hold = locked && !addressOpensSearch;
    return (_jsxs("div", { ...domProps(rest, "address-fields"), ref: root, className: "kui-address", children: [_jsxs("div", { className: "kui-address-zip", "data-failed": failed || undefined, children: [_jsx(AddressInput, { ...common, "data-part": "zip", label: copy.zip, name: names.zip, value: value.zip, onChange: (zip) => set({ zip }), inputMode: "numeric", autoComplete: "postal-code", maxLength: 5, isReadOnly: locked || isReadOnly, description: failed
                            ? copy.digits
                            : canOpen || isPending
                                ? copy.locked
                                : undefined, errorMessage: hidden.zip === undefined ? errors.zip : undefined, control: trigger, opens: canOpen ? "search" : undefined }), _jsxs("div", { className: "kui-address-side", children: [!failed && (_jsx(Button, { ref: button, variant: "outline", startIcon: _jsx(Search, {}), isPending: phase === "opening", isDisabled: isDisabled || isReadOnly, onPress: () => void find(), children: copy.search })), _jsx("div", { role: "status", className: "kui-address-failed", children: failed && (_jsxs(_Fragment, { children: [_jsx(StatusIcon, { kind: "warning", size: 14 }), _jsx("span", { children: copy.failed })] })) })] })] }), _jsx(AddressInput, { ...common, "data-part": "address", label: addressLabel ?? copy.address, name: names.address, value: value.address, onChange: (address) => set({ address }), autoComplete: "address-line1", maxLength: maxLengths?.address, isReadOnly: locked || isReadOnly, description: failed || isReadOnly || isDisabled
                    ? undefined
                    : addressOpensSearch
                        ? copy.locked
                        : copy.filled, errorMessage: hidden.address === undefined ? errors.address : undefined, control: hold
                    ? { tabIndex: -1, onMouseDown: (e) => e.preventDefault() }
                    : trigger, opens: hold ? "hold" : canOpen ? "search" : undefined }), _jsx(AddressInput, { ...common, "data-part": "detail", label: copy.detail, name: names.detail, value: value.detail, onChange: (v) => set({ detail: v }), autoComplete: "address-line2", maxLength: maxLengths?.detail, isRequired: false, isOptional: true, isReadOnly: isReadOnly, description: copy.detailHelp, errorMessage: errors.detail, inputRef: detail })] }));
}
