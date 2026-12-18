import { type FieldWidth } from "../input/field-parts.tsx";
import type { ChoiceFieldProps } from "./choice-field.ts";
import { type SelectOption } from "./select-base.tsx";
export type SelectProps = ChoiceFieldProps & {
    options: readonly SelectOption[];
    /** null이면 아무것도 선택하지 않음 */
    value?: string | null;
    defaultValue?: string | null;
    /** 고른 값이 바뀔 때 — emptyOption을 고르면 null. 읽기 전용 · 저장 중에는 부르지 않음 */
    onChange?: (value: string | null) => void;
    /** 고른 것이 없을 때 필드에 보이는 글 — 기본 「선택해 주십시오」 */
    placeholder?: string;
    /** 맨 위 한 항목 — 고르면 null */
    emptyOption?: string;
    /** 폼은 full, 툴바는 글 길이(fit). 부모의 1/2 · 1/4는 half · quarter(20 0-1) */
    width?: "fit" | FieldWidth;
};
/** 선택 필드(명세 31) */
export declare function Select({ options, value, defaultValue, onChange, placeholder, emptyOption, width, ...field }: SelectProps): import("react").JSX.Element;
