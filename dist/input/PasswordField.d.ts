import { type Ref } from "react";
import type { DomProps } from "../core/dom-props.ts";
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx";
import { type FieldEvents } from "./field-shell.tsx";
export type PasswordFieldProps = DomProps & Omit<FieldCommonProps, "autoComplete"> & FieldWidthProps & FieldEvents & {
    /** 글(제어됨) — 없으면 defaultValue에서 시작해 필드가 든다 */
    value?: string;
    defaultValue?: string;
    /** 글이 바뀔 때마다 새 글 — maxLength를 넘긴 새 글자는 잘라서 준다 */
    onChange?: (v: string) => void;
    /** 자동 채움(WCAG 1.3.5) */
    autoComplete: "current-password" | "new-password";
    maxLength?: number;
    /** 빈 필드의 안내 글 — 이름은 label · aria-label이 따로 준다 */
    placeholder?: string;
    inputRef?: Ref<HTMLInputElement>;
};
/** 비밀번호 필드(명세 24) — 버튼 이름은 그대로 두고 눌림 상태로 알린다. 필드를 떠나도 다시 가리지 않는다(05 20-10) */
export declare function PasswordField({ value, defaultValue, onChange, maxLength, placeholder, inputRef, ...common }: PasswordFieldProps): import("react").JSX.Element;
