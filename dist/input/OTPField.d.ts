import { type DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "./field-parts.tsx";
export type OTPFieldProps = DomProps & Omit<FieldCommonProps, "warningMessage" | "autoComplete" | "isReadOnly"> & {
    /** 숫자 글(제어됨) — 숫자 아닌 글자는 버리고 maxLength 자리까지만 쓴다 */
    value?: string;
    defaultValue?: string;
    /** 자리가 바뀔 때 숫자만 남긴 글 — 저장 중 · 비활성이면 부르지 않음 */
    onChange?: (v: string) => void;
    /** 자리 수 */
    maxLength?: number;
    /** 다 채웠을 때(지웠다가 다시 채우면 다시) */
    onComplete?: (v: string) => void;
    onBlur?: () => void;
};
export declare function OTPField({ label, description, errorMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isPending, name, form, value, defaultValue, onChange, maxLength, onComplete, onBlur, id, ...rest }: OTPFieldProps): import("react").JSX.Element;
