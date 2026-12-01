import { type ReactNode } from "react";
import { type ChoiceFieldProps, type ChoiceOption } from "./choice-field.ts";
export type CheckboxProps = Omit<ChoiceFieldProps, "label" | "isLabelHidden" | "isOptional" | "hideRequiredMark" | "autoComplete"> & {
    /** 글 — 누르는 자리. 링크는 밖에 둔다 */
    children: ReactNode;
    isSelected?: boolean;
    defaultSelected?: boolean;
    onChange?: (isSelected: boolean) => void;
    /** 「모두 동의」처럼 일부만 켜졌을 때 — 누르면 모두 켬(true), 낱개는 앱이 바꾼다 */
    isIndeterminate?: boolean;
    /** 켜졌을 때 폼에 나갈 값 */
    value?: string;
    autoFocus?: boolean;
};
export declare function Checkbox({ children, isSelected, defaultSelected, onChange, isIndeterminate, value, autoFocus, ...props }: CheckboxProps): import("react").JSX.Element;
export type CheckboxGroupProps = ChoiceFieldProps & {
    options: readonly ChoiceOption[];
    value?: readonly string[];
    defaultValue?: readonly string[];
    onChange?: (value: string[]) => void;
    /** 2는 부모 640부터 두 열 */
    columns?: 1 | 2;
};
export declare function CheckboxGroup({ options, value, defaultValue, onChange, columns, ...props }: CheckboxGroupProps): import("react").JSX.Element;
