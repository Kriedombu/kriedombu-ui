import type { DomProps } from "../core/dom-props.ts";
import { type SelectOption } from "./select-base.tsx";
export type FilterPickProps = DomProps & {
    /** 단추 글 · 판 이름(「{label} 필터」) */
    label: string;
    options: readonly SelectOption[];
    /** 고른 값 — null이면 고르지 않음 */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
    /** 판 아래 「{label} 필터 해제」(값이 있을 때만). false면 다시 골라도 값이 그대로(통계r 기간) */
    clearable?: boolean;
    clearLabel?: string;
    isDisabled?: boolean;
};
export declare function FilterPick({ label, options, value, defaultValue, onChange, clearable, clearLabel, isDisabled, ...rest }: FilterPickProps): import("react").JSX.Element;
