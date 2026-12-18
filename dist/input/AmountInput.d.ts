import { type Ref } from "react";
import type { DomProps } from "../core/dom-props.ts";
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx";
import { type FieldEvents } from "./field-shell.tsx";
export type AmountInputProps = DomProps & FieldCommonProps & FieldWidthProps & FieldEvents & {
    /** 비면 null. 수가 아니면 onChange에 NaN */
    value?: number | null;
    defaultValue?: number | null;
    /** 칠 때마다 읽은 수 — 비면 null, 수로 읽지 못하면(음수 · 소수 자리 · 자리 넘침) NaN이고 필드에 오류 글이 나온다 */
    onChange?: (v: number | null) => void;
    /** 뒤 단위(「원」) */
    unit?: string;
    /** 소수 자리 */
    maxFractionDigits?: number;
    /** 떠날 때 쉼표 — false면 친 글 그대로 */
    groupOnBlur?: boolean;
    /** 정수 자리(소수 필드는 소수까지 합쳐 15자리) */
    maxDigits?: number;
    /** 빈 필드의 안내 글 */
    placeholder?: string;
    inputRef?: Ref<HTMLInputElement>;
};
export type AmountProblem = "notInteger" | "notDecimal" | "tooLong" | "noNegative";
/** 금액 글 → 수. 쉼표 · 빈칸은 뺀다. 비면 null · 0 이상의 수가 아니면 NaN과 이유 */
export declare function parseAmount(text: string, { maxFractionDigits, maxDigits }?: {
    maxFractionDigits?: number | undefined;
    maxDigits?: number | undefined;
}): {
    value: number | null;
    problem?: AmountProblem;
    limit?: number;
};
export declare function AmountInput({ value, defaultValue, onChange, unit, maxFractionDigits, groupOnBlur, maxDigits, placeholder, inputRef, onBlur, ...common }: AmountInputProps): import("react").JSX.Element;
