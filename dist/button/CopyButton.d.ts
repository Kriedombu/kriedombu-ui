import { type DomProps } from "../core/dom-props.ts";
import { type ButtonSize } from "./Button.tsx";
export type CopyButtonProps = DomProps & {
    /** 복사할 글 — 함수면 누를 때 호출한다 */
    value: string | (() => string);
    /** 보이는 글 */
    label?: string;
    copiedLabel?: string;
    failedLabel?: string;
    /** 무엇을 복사하는지(보이는 글을 포함) */
    accessibleLabel?: string;
    onCopied?: () => void;
    /** 실패한 글을 보여 주는 안내는 앱이 여기서 */
    onFailed?: () => void;
    /** 됨에서 평소로(ms) */
    resetMs?: number;
    /** md 버튼 높이 · sm 작은 높이(121 코드 블록의 헤더 행) */
    size?: Extract<ButtonSize, "md" | "sm">;
};
export declare function CopyButton({ value, label, copiedLabel, failedLabel, accessibleLabel, onCopied, onFailed, resetMs, size, ...rest }: CopyButtonProps): import("react").JSX.Element;
