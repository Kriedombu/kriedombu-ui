import { type ReactElement, type ReactNode, type RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type OverlayProps } from "./use-overlay.ts";
export type SheetProps = DomProps & Omit<OverlayProps, "trigger"> & {
    /** 여는 버튼 하나(Button · IconButton). 없으면 isOpen · onOpenChange */
    trigger?: ReactElement;
    /** 다이얼로그의 이름 */
    title: string;
    children: ReactNode;
    /** 아래 버튼 — 초기화 → 보기. 닫는 버튼은 slot="close" */
    footer?: ReactNode;
    /** 안의 링크를 누르거나 폼을 보내면 닫힘 */
    closeOnLink?: boolean;
    /** × 이름 */
    closeLabel?: string;
    /** 트리거에 붙는 걸린 조건 수 — 0이면 없음 */
    count?: number;
    /** 연 요소가 사라졌을 때 포커스가 갈 위치 — 없으면 첫 메뉴 링크 · 본문 */
    returnFocus?: RefObject<HTMLElement | null>;
};
export declare function Sheet({ slot, placement, size, hasHandle, trigger, isOpen, defaultOpen, onOpenChange, title, children, footer, closeOnLink, closeLabel, count, returnFocus, ...rest }: SheetProps & {
    slot: "drawer" | "bottom-sheet";
    placement: "left" | "right" | "top" | "bottom";
    size?: "menu" | "panel" | "wide";
    hasHandle?: boolean;
}): import("react").JSX.Element;
