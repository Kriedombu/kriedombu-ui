import { type ReactNode } from "react";
import { type ChoiceFieldProps } from "./choice-field.ts";
export type SegmentOption = {
    value: string;
    label: ReactNode;
    isDisabled?: boolean;
    /** 읽는 이름 — 점수 세그먼트는 「내 점수 8」처럼 */
    "aria-label"?: string;
};
export type SegmentedControlProps = ChoiceFieldProps & {
    options: readonly SegmentOption[];
    /** null이면 아무것도 선택하지 않음 */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
    /** 같은 너비로 채움 */
    fullWidth?: boolean;
    /** score는 세그먼트 10개 — 부모 400 이하에서 다섯씩 두 줄 */
    scale?: "auto" | "score";
};
export declare function SegmentedControl({ options, value, defaultValue, onChange, fullWidth, scale, ...props }: SegmentedControlProps): import("react").JSX.Element;
