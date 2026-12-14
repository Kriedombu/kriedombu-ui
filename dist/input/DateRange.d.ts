import type { DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "./field-parts.tsx";
export type DateRangeValue = {
    from: string;
    to: string;
};
export type DateRangeProps = DomProps & Omit<FieldCommonProps, "label" | "aria-label" | "autoComplete"> & {
    /** 그룹 이름 */
    label: string;
    /** 그룹 이름을 보인다 */
    showLabel?: boolean;
    /** 빈 쪽은 "" */
    value?: DateRangeValue;
    defaultValue?: DateRangeValue;
    onChange?: (v: DateRangeValue) => void;
    /** 폼 이름 — {name}From · {name}To */
    name?: string;
    withCalendar?: boolean;
    minValue?: string;
    maxValue?: string;
    /** 세그먼트의 Enter를 적용으로 잇는 것은 앱 */
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
};
export declare function DateRange({ label, showLabel, value, defaultValue, onChange, name, form, withCalendar, minValue, maxValue, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isReadOnly, isPending, onKeyDown, id, ...rest }: DateRangeProps): import("react").JSX.Element;
