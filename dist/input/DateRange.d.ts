import type { DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps, type FieldWidth } from "./field-parts.tsx";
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
    /** full 1/1(기본 — 폼) · half 1/2 · quarter 1/4 · fit 필드 둘 × 최소 140 + 사이 「~」(필터 바 · 툴바 — 두 칸 라벨은 숨김 · 부모가 좁으면 줄바꿈) */
    width?: "fit" | FieldWidth;
    /** 세그먼트의 Enter를 적용으로 잇는 것은 앱 */
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
};
export declare function DateRange({ label, showLabel, value, defaultValue, onChange, name, form, withCalendar, minValue, maxValue, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isReadOnly, isPending, onKeyDown, width, id, ...rest }: DateRangeProps): import("react").JSX.Element;
