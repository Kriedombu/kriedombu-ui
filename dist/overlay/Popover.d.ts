import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type PopoverProps = DomProps & {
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
