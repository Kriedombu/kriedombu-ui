import { type ChoiceFieldProps, type ChoiceOption } from "./choice-field.ts";
export type RadioGroupProps = ChoiceFieldProps & {
    options: readonly ChoiceOption[];
    /** null이면 아무것도 선택하지 않음 */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
    orientation?: "vertical" | "horizontal";
    /** 보기에 도움말이 있을 때 두 열(부모 640부터) */
    columns?: 1 | 2;
};
export declare function RadioGroup({ options, value, defaultValue, onChange, orientation, columns, ...props }: RadioGroupProps): import("react").JSX.Element;
