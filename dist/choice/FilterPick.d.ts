import { type DomProps } from "../core/dom-props.ts";
import { type SelectOption } from "./select-base.tsx";
export type FilterPickProps = DomProps & {
    /** 버튼 글 · 패널 이름(「{label} 필터」) */
    label: string;
    options: readonly SelectOption[];
    /** 고른 값 — null이면 고르지 않음 */
    value?: string | null;
    defaultValue?: string | null;
    /** 고르거나 풀 때 — 고른 값, 해제면 null. 고르면 패널이 바로 닫히고, 같은 값이면 부르지 않음 */
    onChange?: (value: string | null) => void;
    /** 패널 아래 「{label} 필터 해제」(값이 있을 때만). false면 다시 골라도 값이 그대로(통계r 기간) */
    clearable?: boolean;
    clearLabel?: string;
    isDisabled?: boolean;
};
export declare function FilterPick({ label, options, value, defaultValue, onChange, clearable, clearLabel, isDisabled, ...rest }: FilterPickProps): import("react").JSX.Element;
