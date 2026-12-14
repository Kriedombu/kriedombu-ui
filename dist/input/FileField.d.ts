import type { DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "./field-parts.tsx";
import { type FileRules } from "./file-check.ts";
export type CurrentFile = {
    name: string;
    size?: number;
};
export type FileFieldProps = DomProps & Omit<FieldCommonProps, "autoComplete" | "isReadOnly"> & FileRules & {
    multiple?: boolean;
    /** 이미 업로드한 파일 — 있으면 필수를 채운 것 */
    current?: CurrentFile;
    /** 받은 파일(지우면 빈 배열) */
    onFilesChange?: (files: File[]) => void;
    /** 끌어다 놓기 */
    acceptsDrop?: boolean;
};
export declare function FileField({ label, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isPending, name, form, accept, acceptLabel, maxSize, multiple, current, onFilesChange, acceptsDrop, id, ...rest }: FileFieldProps): import("react").JSX.Element;
