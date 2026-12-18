import { type ReactNode } from "react";
import type { DomProps } from "../core/dom-props.ts";
export type SliderProps = DomProps & {
    label?: ReactNode;
    "aria-label"?: string;
    /** 도움말 — 슬라이더 아래 글, 설명으로 이어 읽힌다 */
    description?: ReactNode;
    /** 지금 값(제어됨) — 없으면 defaultValue(기본 minValue)에서 시작해 안에서 든다 */
    value?: number;
    defaultValue?: number;
    /** 끄는 동안 · 키마다 바뀐 값 — 저장 중이면 부르지 않음. 놓았을 때만 알려면 onChangeEnd */
    onChange?: (v: number) => void;
    /** 끌기를 놓았을 때 · 키 한 번마다 */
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
