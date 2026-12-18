import { type DomProps } from "../core/dom-props.ts";
export type MeterProps = DomProps & {
    /** 이름 — 바의 읽는 이름. hideLabel이면 보이지 않고 읽기만 */
    label: string;
    value: number;
    maxValue?: number;
    /** 값 텍스트(「7 / 30명」) — 기본 퍼센트 */
    valueLabel?: string;
    /** 한도에 가까움 · 넘음 — 색만으로 알리지 않게 valueLabel을 함께 */
    tone?: "default" | "warning" | "danger";
    hideLabel?: boolean;
};
export declare function Meter({ label, value, maxValue, valueLabel, tone, hideLabel, ...rest }: MeterProps): import("react").JSX.Element;
