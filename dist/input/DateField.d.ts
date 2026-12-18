import { type CalendarDate } from "@internationalized/date";
import { type Context, type ReactNode } from "react";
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
type FocusState = {
    focusedDate: CalendarDate;
    setFocusedDate: (d: CalendarDate) => void;
} | null;
/** Home · End는 주의 처음 · 끝(APG · 명세 17) — react-aria 1.21.1은 달의 처음 · 끝으로 간다(실측). 범위 달력은 state에 RangeCalendarStateContext */
export declare function WeekKeys({ children, state: ctx, }: {
    children: ReactNode;
    state?: Context<FocusState>;
}): import("react").JSX.Element;
/** 달력 칸 — react-aria의 오늘은 기기 시간대라, 앱의 시간대와 다르면 표시와 읽는 글을 함께 바꾼다 */
export declare function dayCell(d: CalendarDate, now: CalendarDate, todayWord: string): (p: React.ComponentProps<"div">) => import("react").JSX.Element;
export declare function DateField({ label, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled, isReadOnly, isPending, name, form, autoComplete, value, defaultValue, onChange, onBlur, withCalendar, minValue, maxValue, id, ...rest }: DateFieldProps): import("react").JSX.Element;
export {};
