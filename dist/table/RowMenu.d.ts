import { type DomProps } from "../core/dom-props.ts";
export type RowMenuItem = {
    id: string;
    label: string;
    /** 있으면 링크로 간다 */
    href?: string;
    isDanger?: boolean;
    /** 꺼진 항목 — 까닭은 글에 적는다(화살표가 건너뛸 수 있다) */
    isDisabled?: boolean;
};
export type RowMenuProps = DomProps & {
    /** 항목 이름 — 단추와 메뉴의 이름은 「『{label}』 줄 메뉴」(05 명세끼리 어긋난 것) */
    label: string;
    items: readonly RowMenuItem[];
    /** opener는 ⋯ 단추 — 확인 창이 닫힌 뒤 초점을 돌려줄 자리 */
    onAction?: (id: string, opener: HTMLElement | null) => void;
    isDisabled?: boolean;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
export declare function RowMenu({ label, items, onAction, isDisabled, isOpen, defaultOpen, onOpenChange, ...rest }: RowMenuProps): import("react").JSX.Element;
