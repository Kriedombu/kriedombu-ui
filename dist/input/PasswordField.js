"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { InputGroup as HeroInputGroup } from "@heroui/react";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCopy } from "../copy/copy-context.js";
import { FieldShell, setRef } from "./field-shell.js";
import { InputGroup } from "./InputGroup.js";
import { useFieldText } from "./use-field-text.js";
// 한 폼의 비밀번호 필드들 — 둘 이상이면 보기 버튼 이름에 라벨을 붙인다(05 20-34)
const groups = new WeakMap();
function useSiblings(ref) {
    const [many, setMany] = useState(false);
    useEffect(() => {
        const form = ref.current?.form;
        if (!form)
            return;
        const set = groups.get(form) ?? new Set();
        groups.set(form, set);
        const look = () => setMany(set.size > 1);
        set.add(look);
        set.forEach((f) => f());
        return () => {
            set.delete(look);
            set.forEach((f) => f());
        };
    }, [ref]);
    return many;
}
/** 비밀번호 필드(명세 24) — 버튼 이름은 그대로 두고 눌림 상태로 알린다. 필드를 떠나도 다시 가리지 않는다(05 20-10) */
export function PasswordField({ value, defaultValue, onChange, maxLength, placeholder, inputRef, ...common }) {
    const copy = useCopy();
    const el = useRef(null);
    const [shown, setShown] = useState(false);
    const many = useSiblings(el);
    const field = useFieldText({
        value,
        defaultValue,
        onChange,
        inputRef: el,
        maxLength,
    });
    const label = typeof common.label === "string" ? common.label : common["aria-label"];
    return (_jsx(FieldShell, { ...common, slot: "password-field", type: shown ? "text" : "password", field: field, controlRef: el, children: _jsx(InputGroup, { suffix: _jsx("button", { type: "button", className: "kui-reveal", "aria-pressed": shown, "aria-label": many && label
                    ? copy.password.revealOf(String(label))
                    : copy.password.reveal, disabled: common.isDisabled, onClick: () => setShown((v) => !v), children: shown ? (_jsx(EyeOff, { size: 16, "aria-hidden": "true" })) : (_jsx(Eye, { size: 16, "aria-hidden": "true" })) }), children: _jsx(HeroInputGroup.Input, { ref: (node) => {
                    el.current = node;
                    setRef(inputRef, node);
                }, placeholder: placeholder, autoCapitalize: "off", autoCorrect: "off", spellCheck: "false", "data-focus-target": "", "data-before-affix": "", className: "kui-input-inner" }) }) }));
}
