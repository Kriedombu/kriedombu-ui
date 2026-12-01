import { type Ref } from "react";
import type { DomProps } from "../core/dom-props.ts";
import type { CountProps } from "./CharacterCount.tsx";
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx";
import { type FieldEvents } from "./field-shell.tsx";
export type TextAreaProps = DomProps & FieldCommonProps & FieldWidthProps & CountProps & FieldEvents & {
    value?: string;
    defaultValue?: string;
    onChange?: (v: string) => void;
    /** 처음 줄 수 — 최소 높이 */
    rows?: number;
    /** 글에 맞춰 자란다(스크롤 없음) */
    autoGrow?: boolean;
    placeholder?: string;
    inputRef?: Ref<HTMLTextAreaElement>;
};
/** 여러 줄 입력(명세 14) */
export declare function TextArea({ value, defaultValue, onChange, rows, autoGrow, placeholder, inputRef, ...common }: TextAreaProps): import("react").JSX.Element;
