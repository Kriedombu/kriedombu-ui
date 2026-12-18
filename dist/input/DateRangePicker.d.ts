import { type DomProps } from "../core/dom-props.ts";
import { type DateRangeValue } from "./DateRange.tsx";
/** 미리 정한 범위 — 「최근 7일」처럼 이름 + 기간(앱이 오늘에서 계산해 준다) */
export type DateRangePreset = {
    label: string;
    value: DateRangeValue;
};
export type DateRangePickerProps = DomProps & {
    /** 버튼 글 · 창 이름 · 입력 그룹 이름(「기간」) */
    label: string;
    /** 적용한 기간 — 빈 쪽은 "". 둘 다 비면 고르지 않음 */
    value?: DateRangeValue;
    defaultValue?: DateRangeValue;
    /** 적용 · 해제할 때만(창 안에서 고르는 동안은 부르지 않음) · 같은 값이면 부르지 않음 */
    onChange?: (v: DateRangeValue) => void;
    /** 미리 정한 범위(위에서 아래로 짧은 것부터 — Polaris). 없으면 입력과 달력만 */
    presets?: readonly DateRangePreset[];
    /** 고를 수 있는 기간 — 달력에서 그 밖은 못 누르고, 친 날짜는 떠날 때 오류 */
    minValue?: string;
    maxValue?: string;
    /** 폼 이름 — 적용한 기간을 {name}From · {name}To 숨은 필드로(GET 폼) */
    name?: string;
    form?: string;
    isDisabled?: boolean;
};
export declare function DateRangePicker({ label, value, defaultValue, onChange, presets, minValue, maxValue, name, form, isDisabled, ...rest }: DateRangePickerProps): import("react").JSX.Element;
