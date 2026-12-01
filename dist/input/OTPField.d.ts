import { type DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "./field-parts.tsx";
export type OTPFieldProps = DomProps & Omit<FieldCommonProps, "warningMessage" | "autoComplete" | "isReadOnly"> & {
    value?: string;
    defaultValue?: string;
    onChange?: (v: string) => void;
    /** 자리 수 */
    maxLength?: number;
    /** 다 채웠을 때(지웠다가 다시 채우면 다시) */
    onComplete?: (v: string) => void;
    onBlur?: () => void;
};
export declare function OTPField({ label, description, errorMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isPending, name, form, value, defaultValue, onChange, maxLength, onComplete, onBlur, id, ...rest }: OTPFieldProps): import("react").JSX.Element;
