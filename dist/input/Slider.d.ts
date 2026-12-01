import { type ReactNode } from "react";
import type { DomProps } from "../core/dom-props.ts";
export type SliderProps = DomProps & {
    label?: ReactNode;
    "aria-label"?: string;
    description?: ReactNode;
    value?: number;
    defaultValue?: number;
    onChange?: (v: number) => void;
    /** 끌기를 놓았을 때 · 글쇠 한 번마다 */
    onChangeEnd?: (v: number) => void;
    minValue?: number;
    maxValue?: number;
    step?: number;
    /** 보이는 값이자 읽는 값 */
    formatValue?: (v: number) => string;
    isDisabled?: boolean;
    /** 저장 중 — 모양은 그대로, 값은 바뀌지 않는다 */
    isPending?: boolean;
    name?: string;
    form?: string;
};
export declare function Slider({ label, description, value, defaultValue, onChange, onChangeEnd, minValue, maxValue, step, formatValue, isDisabled, isPending, name, form, id, ...rest }: SliderProps): import("react").JSX.Element;
