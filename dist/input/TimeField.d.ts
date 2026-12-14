import type { DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "./field-parts.tsx";
export type TimeFieldProps = DomProps & Omit<FieldCommonProps, "autoComplete"> & {
    /** 「HH:MM」 글, 비면 "" */
    value?: string;
    defaultValue?: string;
    onChange?: (v: string) => void;
    onBlur?: () => void;
    /** 선택할 수 있는 시각 — 밖이면 떠날 때 오류 */
    minValue?: string;
    maxValue?: string;
    /** 12 = 오전/오후 세그먼트 + 필드 옆 「오전 | 오후」(기본 · 데모) · 24 = 24시간제(나눔 버튼 없음) */
    hourCycle?: 12 | 24;
};
export declare function TimeField({ label, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isReadOnly, isPending, name, form, value, defaultValue, onChange, onBlur, minValue, maxValue, hourCycle, id, ...rest }: TimeFieldProps): import("react").JSX.Element;
