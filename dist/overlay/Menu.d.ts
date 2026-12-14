import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type MenuItem = {
    id: string;
    label: ReactNode;
    /** 글이 아닌 label일 때 읽고 찾는 글 */
    textValue?: string;
    icon?: ReactNode;
    href?: string;
    target?: "_blank";
    isDisabled?: boolean;
    /** 선택된 항목(모드) — 오른쪽 체크 + 굵은 글 */
    isSelected?: boolean;
    tone?: "default" | "danger";
};
export type MenuSection = {
    id: string;
    label?: string;
    items: readonly MenuItem[];
    /** single이면 하나 고르는 그룹(menuitemradio) */
    selectionMode?: "none" | "single";
};
export type MenuProps = DomProps & {
    /** 여는 버튼 — 이 패키지의 Button · IconButton */
    trigger: ReactNode;
    /** 메뉴 이름 */
    label: string;
    sections: readonly MenuSection[];
    /** 맨 위 이름 항목(눌리지 않음) */
    header?: {
        label: string;
        badge?: ReactNode;
    };
    /** 동작 — opener는 연 버튼(다이얼로그가 닫힌 뒤 포커스를 돌려줄 위치). 메뉴가 다 닫힌 뒤에 불린다 */
    onAction?: (id: string, opener: HTMLElement | null) => void;
    placement?: "bottom start" | "bottom end" | "top start" | "top end";
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
export declare function Menu({ trigger, label, sections, header, onAction, placement, isOpen, defaultOpen, onOpenChange, ...rest }: MenuProps): import("react").JSX.Element;
