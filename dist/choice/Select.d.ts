import { type FieldWidth } from "../input/field-parts.tsx";
import type { ChoiceFieldProps } from "./choice-field.ts";
import { type SelectOption } from "./select-base.tsx";
export type SelectProps = ChoiceFieldProps & {
    options: readonly SelectOption[];
    /** null이면 아무것도 선택하지 않음 */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
    placeholder?: string;
    /** 맨 위 한 줄 — 고르면 null */
    emptyOption?: string;
    /** 폼은 full, 도구 줄은 글 길이(fit). 부모의 1/2 · 1/4는 half · quarter(20 0-1 — W2 판정 5-1) */
    width?: "fit" | FieldWidth;
};
/** 선택 칸(명세 31) */
export declare function Select({ options, value, defaultValue, onChange, placeholder, emptyOption, width, ...field }: SelectProps): import("react").JSX.Element;
