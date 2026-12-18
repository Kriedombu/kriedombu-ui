import { type ReactNode } from "react";
import { type ChoiceFieldProps, type ChoiceOption } from "./choice-field.ts";
export type CheckboxProps = Omit<ChoiceFieldProps, "label" | "isLabelHidden" | "isOptional" | "hideRequiredMark" | "autoComplete"> & {
    /** 글 — 클릭 영역. 링크는 밖에 둔다 */
    children: ReactNode;
    isSelected?: boolean;
    defaultSelected?: boolean;
    /** 켜고 끌 때 새 상태 — 일부 켜짐(isIndeterminate)을 누르면 늘 true. 하이드레이션 전에 누른 것은 붙은 직후 한 번 */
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
    /** 켠 값 목록이 바뀔 때 새 배열 — 하이드레이션 전에 누른 보기는 붙은 직후 받는다. 읽기 전용 · 저장 중에는 바뀌지 않음 */
    onChange?: (value: string[]) => void;
    /** 2는 부모 640부터 두 열 */
    columns?: 1 | 2;
};
export declare function CheckboxGroup({ options, value, defaultValue, onChange, columns, ...props }: CheckboxGroupProps): import("react").JSX.Element;
