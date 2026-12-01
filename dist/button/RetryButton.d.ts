import { type DomProps } from "../core/dom-props.ts";
export type RetryButtonProps = DomProps & {
    /** 약속을 돌려주면 끝날 때까지 처리 중 */
    onRetry: () => void | Promise<unknown>;
    label?: string;
    /** 오류 화면의 주 동작은 primary */
    variant?: "outline" | "primary";
    /** md 단추 높이(--kui-c-h) · sm 얇은 단추(--kui-c-h-sm — 1 Button의 sm · 촘촘 28) — 결과 창(66)은 sm(W2 D2 66) */
    size?: "md" | "sm";
    /** 도는 화살표의 자리 — start 글 앞 · end 글 뒤(1 Button spinnerPlacement와 같은 꼴 · W2 D2 71) */
    iconPlacement?: "start" | "end";
};
export declare function RetryButton({ onRetry, label, variant, size, iconPlacement, ...rest }: RetryButtonProps): import("react").JSX.Element;
