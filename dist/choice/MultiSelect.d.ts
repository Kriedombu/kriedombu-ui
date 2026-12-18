import type { ChoiceFieldProps } from "./choice-field.ts";
import { type SelectOption } from "./select-base.tsx";
export type MultiSelectProps = ChoiceFieldProps & {
    options: readonly SelectOption[];
    value?: readonly string[];
    defaultValue?: readonly string[];
    /** 고른 값 목록이 바뀔 때 새 배열 — 읽기 전용 · 저장 중에는 부르지 않음 */
    onChange?: (value: string[]) => void;
    /** 필드에 보일 글 — 기본은 이름을 쉼표로 이음 */
    formatValue?: (values: readonly string[]) => string;
    /** 고른 것이 없을 때 필드에 보이는 글 — 기본 「선택해 주십시오」 */
    placeholder?: string;
};
/** 여러 개 선택(명세 33) */
export declare function MultiSelect({ options, value, defaultValue, onChange, formatValue, placeholder, ...field }: MultiSelectProps): import("react").JSX.Element;
