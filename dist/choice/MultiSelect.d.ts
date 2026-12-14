import type { ChoiceFieldProps } from "./choice-field.ts";
import { type SelectOption } from "./select-base.tsx";
export type MultiSelectProps = ChoiceFieldProps & {
    options: readonly SelectOption[];
    value?: readonly string[];
    defaultValue?: readonly string[];
    onChange?: (value: string[]) => void;
    /** 필드에 보일 글 — 기본은 이름을 쉼표로 이음 */
    formatValue?: (values: readonly string[]) => string;
    placeholder?: string;
};
/** 여러 개 선택(명세 33) */
export declare function MultiSelect({ options, value, defaultValue, onChange, formatValue, placeholder, ...field }: MultiSelectProps): import("react").JSX.Element;
