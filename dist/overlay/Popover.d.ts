import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type PopoverProps = DomProps & {
    /** 패널을 여는 버튼(Button · IconButton처럼 press를 받는 요소) — 패널은 그 옆 placement 자리에 뜬다 */
    trigger: ReactNode;
    title?: ReactNode;
    children: ReactNode;
    placement?: "top" | "bottom" | "start" | "end" | "bottom start" | "bottom end";
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
/** popover 패널 — 짧은 설명(명세 62). 제목이 없으면 aria-label을 준다 */
export declare function Popover({ trigger, title, children, placement, isOpen, defaultOpen, onOpenChange, ...rest }: PopoverProps): import("react").JSX.Element;
