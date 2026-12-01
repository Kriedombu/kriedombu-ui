import { type ReactNode } from "react";
import { type ButtonVariant } from "../button/Button.tsx";
import type { DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "./field-parts.tsx";
import { type FileRules } from "./file-check.ts";
export type FileButtonProps = DomProps & Pick<FieldCommonProps, "label" | "aria-label" | "description" | "errorMessage" | "isRequired" | "isOptional" | "hideRequiredMark" | "isInvalid" | "isDisabled" | "isPending"> & FileRules & {
    /** 「CSV 파일 업로드」 · 「파일 선택」 */
    buttonLabel?: string;
    variant?: ButtonVariant;
    multiple?: boolean;
    onFilesChange?: (files: File[]) => void;
    /** 읽은 결과 — role="status" */
    resultText?: ReactNode;
    /** 처리 중에 읽는 글 — 없으면 「{이름} 읽는 중…」 */
    pendingText?: string;
};
export declare function FileButton({ label, description, errorMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isPending, accept, acceptLabel, maxSize, buttonLabel, variant, multiple, onFilesChange, resultText, pendingText, id, ...rest }: FileButtonProps): import("react").JSX.Element;
