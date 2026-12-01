import type { DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "./field-parts.tsx";
export type DateFieldProps = DomProps & FieldCommonProps & {
    /** 「2026-11-25」 글, 비면 "" */
    value?: string;
    defaultValue?: string;
    onChange?: (v: string) => void;
    onBlur?: () => void;
    withCalendar?: boolean;
    /** 고를 수 있는 기간 — 달력에서 그 밖은 못 누르고, 친 날짜는 떠날 때 오류 */
    minValue?: string;
    maxValue?: string;
};
export declare function DateField({ label, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isReadOnly, isPending, name, form, autoComplete, value, defaultValue, onChange, onBlur, withCalendar, minValue, maxValue, id, ...rest }: DateFieldProps): import("react").JSX.Element;
