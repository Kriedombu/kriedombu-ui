import { type ReactNode, type Ref, type RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type CountProps } from "./CharacterCount.tsx";
import { type FieldCommonProps, type FieldWidthProps } from "./field-parts.tsx";
import type { useFieldText } from "./use-field-text.ts";
export type TextEl = HTMLInputElement | HTMLTextAreaElement;
/** 포커스 사건 — 형식 검사는 필드를 떠날 때(0-5) */
export type FieldEvents = {
    onBlur?: () => void;
    onFocus?: () => void;
    /** 열리며 포커스를 준다 — 다음 프레임에 */
    autoFocus?: boolean;
};
export type FieldInputMode = "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search";
export type FieldShellProps = DomProps & FieldCommonProps & FieldWidthProps & CountProps & FieldEvents & {
    slot: string;
    field: ReturnType<typeof useFieldText>;
    controlRef: RefObject<TextEl | null>;
    /** 컴포넌트의 글(수가 아님) — 앱의 오류보다 앞선다 */
    ownError?: ReactNode;
    type?: "text" | "email" | "tel" | "url" | "password";
    inputMode?: FieldInputMode;
    /** 앞 붙임의 글 — 이름에 이어 붙인다(05 20-13) */
    prefixText?: string;
    prefixId?: string;
    /** 뒤 붙임 — 설명으로 잇는다 */
    suffixId?: string;
    /** 보이는 입력에 폼 이름을 주지 않는다(숨은 입력이 대신) */
    hidesName?: boolean;
    /** 필드 — 안의 입력은 HeroUI 컨텍스트를 받는다 */
    children: ReactNode;
    /** 필드 뒤에 그릴 것(숨은 입력) */
    after?: ReactNode;
};
/** 앱이 준 ref를 채운다 */
export declare function setRef<T>(ref: Ref<T> | undefined, el: T | null): void;
export declare const rootDomProps: (rest: object, slot?: string) => {
    [k: string]: unknown;
};
export declare function FieldShell({ slot, field, controlRef, ownError, type, inputMode, prefixText, prefixId, suffixId, hidesName, children, after, label, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isReadOnly, isPending, name, form, autoComplete, showCount, countMax, maxLength, countBy, onBlur, onFocus, autoFocus, width, id, ...rest }: FieldShellProps): import("react").JSX.Element;
/** 늘 있는 라이브 리전 */
export declare function FieldLive({ children }: {
    children: string;
}): import("react").JSX.Element;
