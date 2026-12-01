import { type ReactNode, type Ref } from "react";
import type { DomProps } from "../core/dom-props.ts";
import type { CountProps } from "./CharacterCount.tsx";
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx";
import { type FieldEvents, type FieldInputMode } from "./field-shell.tsx";
export type FieldProps = DomProps & FieldCommonProps & FieldWidthProps & CountProps & FieldEvents & {
    value?: string;
    defaultValue?: string;
    onChange?: (v: string) => void;
    /** 전화는 tel, 이메일은 email(휴대폰 자판). 비밀번호는 24 */
    type?: "text" | "email" | "tel" | "url";
    inputMode?: FieldInputMode;
    placeholder?: string;
    /** 앞뒤 붙임(109) — 앞의 글은 이름에, 뒤의 글은 설명에 이어진다 */
    prefix?: ReactNode;
    suffix?: ReactNode;
    inputRef?: Ref<HTMLInputElement>;
};
/** 입력 칸(명세 13) — 한 줄 글 */
export declare function Field({ value, defaultValue, onChange, type, placeholder, prefix, suffix, inputRef, ...common }: FieldProps): import("react").JSX.Element;
