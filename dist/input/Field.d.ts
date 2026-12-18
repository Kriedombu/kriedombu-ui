import { type ReactNode, type Ref } from "react";
import type { DomProps } from "../core/dom-props.ts";
import type { CountProps } from "./CharacterCount.tsx";
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx";
import { type FieldEvents, type FieldInputMode } from "./field-shell.tsx";
export type FieldProps = DomProps & FieldCommonProps & FieldWidthProps & CountProps & FieldEvents & {
    /** 글(제어됨) — 없으면 defaultValue에서 시작해 필드가 든다 */
    value?: string;
    defaultValue?: string;
    /** 글이 바뀔 때마다 새 글 — maxLength를 넘긴 새 글자는 잘라서 준다(한글 조합 중에는 자르지 않음) */
    onChange?: (v: string) => void;
    /** 전화는 tel, 이메일은 email(휴대폰 자판). 비밀번호는 24 */
    type?: "text" | "email" | "tel" | "url";
    inputMode?: FieldInputMode;
    /** 빈 필드의 안내 글 — 이름은 label · aria-label이 따로 준다 */
    placeholder?: string;
    /** 앞뒤 붙임(109) — 앞의 글은 이름에, 뒤의 글은 설명에 이어진다 */
    prefix?: ReactNode;
    suffix?: ReactNode;
    inputRef?: Ref<HTMLInputElement>;
};
/** 입력 칸(명세 13) — 한 줄 글 */
export declare function Field({ value, defaultValue, onChange, type, placeholder, prefix, suffix, inputRef, ...common }: FieldProps): import("react").JSX.Element;
