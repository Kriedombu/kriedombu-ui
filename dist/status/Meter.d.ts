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
    /** 바 높이 — sm은 4(ProgressBar sm과 같음 · 표 셀처럼 좁은 자리) */
    size?: "md" | "sm";
    /** 놓는 꼴 — stack은 이름 · 값 줄 아래 바, inline은 한 줄(이름 왼쪽 · 바가 남은 너비 · 값 오른쪽 · 세로 가운데 — 표 셀 안. Carbon progress bar inline) */
    layout?: "stack" | "inline";
};
export declare function Meter({ label, value, maxValue, valueLabel, tone, hideLabel, size, layout, ...rest }: MeterProps): import("react").JSX.Element;
