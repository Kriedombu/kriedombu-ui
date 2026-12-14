import { type ChoiceFieldProps } from "./choice-field.ts";
export type ComboBoxOption = {
    value: string;
    label: string;
    /** 두 번째 줄 — 숫자 3자리 이상이면 여기서도 찾는다(사업자번호) */
    help?: string;
};
export type ComboBoxProps = ChoiceFieldProps & {
    options: readonly ComboBoxOption[];
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** 해제하면 이 값(「전체」 보기가 있으면 그 값) */
    emptyValue?: string;
    /** 맞는 옵션이 없을 때 패널 안 글 */
    emptyText?: string;
    placeholder?: string;
};
export declare function ComboBox({ options, value, defaultValue, onChange, emptyValue, emptyText, placeholder, ...field }: ComboBoxProps): import("react").JSX.Element;
