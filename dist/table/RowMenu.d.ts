import { type DomProps } from "../core/dom-props.ts";
export type RowMenuItem = {
    id: string;
    label: string;
    /** 있으면 링크로 간다 */
    href?: string;
    isDanger?: boolean;
    /** 꺼진 항목 — 이유는 글에 적는다(화살표가 건너뛸 수 있다) */
    isDisabled?: boolean;
};
export type RowMenuProps = DomProps & {
    /** 항목 이름 — 버튼과 메뉴의 이름은 「『{label}』 행 메뉴」(05 명세끼리 어긋난 것) */
    label: string;
    /** 메뉴 항목 — id · 글, href를 주면 링크 · isDanger면 위험 색 · isDisabled면 꺼짐. 고르면 메뉴가 닫힌 뒤 onAction(id) */
    items: readonly RowMenuItem[];
    /** opener는 ⋯ 버튼 — 확인 다이얼로그가 닫힌 뒤 포커스를 돌려줄 위치 */
    onAction?: (id: string, opener: HTMLElement | null) => void;
    isDisabled?: boolean;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
export declare function RowMenu({ label, items, onAction, isDisabled, isOpen, defaultOpen, onOpenChange, ...rest }: RowMenuProps): import("react").JSX.Element;
