"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 은행 칸(명세 22) — 대런 웹 kit/bank-field.tsx · 어드민 trade/bank-field.tsx
//  - 31 Select(목록 + 「기타(직접 입력)」) → 기타를 고르면 그 아래 Field 하나(사이 --k — 05 폼 간격 1A)
//  - 기타에서 다른 은행으로 바꿔도 이름 글은 버리지 않고 감춤만(어드민 { ...value, bank }) — 감춘 칸은 폼에 실리지 않는다
//  - 「기타: 이름」으로 묶어 보내기와 저장된 글을 되풀기는 앱(어드민 bankValueOf · bankDraftOf)
import { Select } from "../choice/Select.js";
import { useControlled } from "../choice/use-controlled.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Field } from "./Field.js";
/** 고르는 값 「기타(직접 입력)」 */
export const BANK_OTHER = "__other";
const EMPTY = { bank: null, other: "" };
export function BankField({ banks, value, defaultValue = EMPTY, onChange, otherMaxLength, errors = {}, label, isRequired = true, name, form, isDisabled, isReadOnly, isPending, ...rest }) {
    const copy = useCopy().bank;
    const [v, setV] = useControlled(value, defaultValue, onChange);
    const isOther = v.bank === BANK_OTHER;
    const state = { isDisabled, isReadOnly, isPending, isRequired, form };
    return (_jsxs("div", { ...domProps(rest), "data-slot": "bank-field", className: "kui-bank", children: [_jsx(Select, { ...state, label: label ?? copy.label, placeholder: copy.placeholder, options: [
                    ...banks.map((b) => ({ value: b, label: b })),
                    { value: BANK_OTHER, label: copy.other },
                ], value: v.bank, onChange: (bank) => setV({ ...v, bank }), errorMessage: isOther ? undefined : errors.bank, name: name }), isOther && (_jsx(Field, { ...state, label: copy.otherLabel, description: copy.otherHelp, value: v.other, onChange: (other) => setV({ ...v, other }), maxLength: otherMaxLength, errorMessage: errors.other, name: name ? `${name}Other` : undefined }))] }));
}
