import { type ReactNode } from "react";
import { type Key } from "react-aria-components";
import { type FieldWidth } from "../input/field-parts.tsx";
import { type ChoiceFieldProps } from "./choice-field.ts";
export type SelectOption = {
    value: string;
    label: string;
    isDisabled?: boolean;
};
/** 「정하지 않음」 항목의 열쇠 — 폼에는 빈 글로 나간다 */
export declare const EMPTY_KEY = "";
type Props = {
    slot: "select" | "multi-select";
    mode: "single" | "multiple";
    field: ChoiceFieldProps;
    options: readonly SelectOption[];
    emptyOption?: string;
    keys: Key | readonly Key[] | null;
    onKeys: (keys: Key | readonly Key[] | null) => void;
    /** 필드에 보일 글 — 비면 자리 표시자 */
    text: string;
    placeholder?: string;
    width?: "fit" | FieldWidth;
};
export declare function SelectBase({ slot, mode, field, options, emptyOption, keys, onKeys, text, placeholder, width, }: Props): import("react").JSX.Element;
/** 펼친 목록의 빈 글 */
export declare const EmptyLine: () => import("react").JSX.Element;
/** 목록 한 항목 — 선택한 항목은 오른쪽 체크만 */
export declare function OptionLine({ value, text, isDisabled, children, }: {
    value: string;
    text: string;
    isDisabled?: boolean;
    children: ReactNode;
}): import("react").JSX.Element;
export {};
