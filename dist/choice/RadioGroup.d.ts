import { type ChoiceFieldProps, type ChoiceOption } from "./choice-field.ts";
export type RadioGroupProps = ChoiceFieldProps & {
    options: readonly ChoiceOption[];
    /** null이면 아무것도 선택하지 않음 */
    value?: string | null;
    defaultValue?: string | null;
    /** 고른 보기가 바뀔 때 새 값 — 하이드레이션 전에 누른 보기는 붙은 직후 받는다. 읽기 전용 · 저장 중에는 바뀌지 않음 */
    onChange?: (value: string | null) => void;
    orientation?: "vertical" | "horizontal";
    /** 보기에 도움말이 있을 때 두 열(부모 640부터) */
    columns?: 1 | 2;
};
export declare function RadioGroup({ options, value, defaultValue, onChange, orientation, columns, ...props }: RadioGroupProps): import("react").JSX.Element;
