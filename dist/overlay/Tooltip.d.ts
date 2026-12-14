import { type ReactElement, type ReactNode } from "react";
export type TooltipPlacement = "top" | "bottom" | "start" | "end";
export type TooltipProps = {
    /** 툴팁 글(한두 줄) */
    content: ReactNode;
    /** 포커스를 받는 요소 하나 */
    children: ReactElement<{
        "aria-describedby"?: string;
    }>;
    placement?: TooltipPlacement;
    offset?: number;
    /** 기다림(ms) — 접힌 메뉴는 0 */
    delay?: number;
    /** false면 aria-describedby로 잇지 않는다(이름과 같은 글) */
    describes?: boolean;
    isDisabled?: boolean;
    /** 터치로 눌러도 연다(잘린 글) */
    opensOnTouch?: boolean;
};
export declare function Tooltip({ content, children, placement, offset, delay, describes, isDisabled, opensOnTouch, }: TooltipProps): import("react").JSX.Element;
