import { type Ref } from "react";
import type { DomProps } from "../core/dom-props.ts";
import type { CountProps } from "./CharacterCount.tsx";
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx";
import { type FieldEvents } from "./field-shell.tsx";
export type TextAreaProps = DomProps & FieldCommonProps & FieldWidthProps & CountProps & FieldEvents & {
    /** 글(제어됨) — 없으면 defaultValue에서 시작해 필드가 든다 */
    value?: string;
    defaultValue?: string;
    /** 글이 바뀔 때마다 새 글 — maxLength를 넘긴 새 글자는 잘라서 준다(한글 조합 중에는 자르지 않음) */
    onChange?: (v: string) => void;
    /** 처음 줄 수 — 최소 높이 */
    rows?: number;
    /** 글에 맞춰 자란다(스크롤 없음) */
    autoGrow?: boolean;
    /** 빈 필드의 안내 글 — 이름은 label · aria-label이 따로 준다 */
    placeholder?: string;
    inputRef?: Ref<HTMLTextAreaElement>;
};
/** 여러 줄 입력(명세 14) */
export declare function TextArea({ value, defaultValue, onChange, rows, autoGrow, placeholder, inputRef, ...common }: TextAreaProps): import("react").JSX.Element;
