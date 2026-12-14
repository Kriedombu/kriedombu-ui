import { type DomProps } from "../core/dom-props.ts";
export type RetryButtonProps = DomProps & {
    /** 약속을 돌려주면 끝날 때까지 처리 중 */
    onRetry: () => void | Promise<unknown>;
    label?: string;
    /** 오류 화면의 주요 액션은 primary */
    variant?: "outline" | "primary";
    /** md 버튼 높이(--kui-c-h) · sm 얇은 버튼(--kui-c-h-sm — 1 Button의 sm · 촘촘 28) — 결과 다이얼로그(66)은 sm */
    size?: "md" | "sm";
    /** 도는 화살표의 위치 — start 글 앞 · end 글 뒤(1 Button spinnerPlacement와 같은 패턴) */
    iconPlacement?: "start" | "end";
};
export declare function RetryButton({ onRetry, label, variant, size, iconPlacement, ...rest }: RetryButtonProps): import("react").JSX.Element;
