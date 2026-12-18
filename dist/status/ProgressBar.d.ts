import { type SpinnerPlacement } from "../button/Button.tsx";
import { type DomProps } from "../core/dom-props.ts";
export type ProgressBarProps = DomProps & {
    /** 없으면 얼마나 걸릴지 모름 — 흐른다 */
    value?: number;
    maxValue?: number;
    /** 무엇의 진행인지 */
    label: string;
    /** 기본 퍼센트 */
    valueText?: string;
    hideLabel?: boolean;
    /** sm은 행 안(20)의 4 */
    size?: "md" | "sm";
};
export declare function ProgressBar({ value, maxValue, label, valueText, hideLabel, size, ...rest }: ProgressBarProps): import("react").JSX.Element;
export type BusyNoteProps = DomProps & {
    /** 진행 중인 일의 글 — 점 아이콘과 함께, 상태 영역(role="status") 안 */
    title: string;
    /** 단계 글 — 바뀔 때만 읽힌다 */
    note?: string;
    /** 지난 시간(초) — 초마다 읽지 않게 보이기만 한다 */
    elapsed?: number;
    onAbort?: () => void;
    /** 중단 버튼의 「중단 중」 옆 스피너 위치(1 Button spinnerPlacement) */
    spinnerPlacement?: SpinnerPlacement;
};
export declare function BusyNote({ title, note, elapsed, onAbort, spinnerPlacement, ...rest }: BusyNoteProps): import("react").JSX.Element;
