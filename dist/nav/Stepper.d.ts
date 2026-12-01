import { type DomProps } from "../core/dom-props.ts";
export type StepState = "done" | "now" | "error" | "todo";
export type Step = {
    id: string;
    label: string;
    state: StepState;
    /** 끝남 · 확인 필요 단계에서만 링크가 된다 */
    href?: string;
    /** 지금 자리 — 상태와 따로(지금 단계에 오류가 난 때) */
    isCurrent?: boolean;
};
export type StepperProps = DomProps & {
    steps: readonly Step[];
    /** 이름 — 기본 stepper.label(「진행 단계」) */
    label?: string;
};
export declare function Stepper({ steps, label, ...rest }: StepperProps): import("react").JSX.Element;
