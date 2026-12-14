import { type ReactElement, type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
/** 셸을 감싸는 컨테이너 — 셸 바(80 · 81)가 이 너비로 가로 메뉴 · 드로어를 고른다(05 60·70-2 · 3) */
export declare function Shell({ children, ...rest }: DomProps & {
    children: ReactNode;
}): import("react").JSX.Element;
export type StickyHeaderProps = DomProps & {
    /** 이만큼 넘게 내리면 얇아진다 */
    shrinkAt?: number;
    /** 이 안으로 올라와야 되돌아온다 */
    growAt?: number;
    /** 헤더 한 줄(로고 · 메뉴 · 아이콘 링크 — 앱) */
    children: ReactNode;
};
export declare function StickyHeader({ shrinkAt, growAt, children, ...rest }: StickyHeaderProps): import("react").JSX.Element;
export type NavItem = {
    href: string;
    label: string;
    /** 앱이 모양을 고르는 표시(data-emphasis) */
    isEmphasis?: boolean;
    icon?: ReactNode;
};
type NavListProps = DomProps & {
    items: readonly NavItem[];
    /** 지금 주소 — 안 주면 지금 주소로 고른다(currentHref) */
    current?: string | null;
    /** 이 너비부터 가로 메뉴(NavLinks와 NavDrawer가 같은 값) */
    wideFrom?: 768 | 1024;
    /** nav 이름 — 기본 nav.main */
    label?: string;
};
export type NavLinksProps = NavListProps;
export declare function NavLinks({ items, current, wideFrom, label, ...rest }: NavLinksProps): import("react").JSX.Element;
export type NavDrawerProps = NavListProps & {
    /** 드로어 헤더 */
    title: string;
    /** 메뉴 아래 그룹 — 항목 형태는 NavDrawer.Row(모드 한 줄은 ThemeToggle variant="row") */
    children?: ReactNode;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
declare function NavDrawerRoot({ items, current, wideFrom, label, title, children, isOpen, defaultOpen, onOpenChange, ...rest }: NavDrawerProps): import("react").JSX.Element;
export type NavDrawerRowProps = DomProps & {
    href: string;
    icon?: ReactNode;
    children: string;
};
/** 드로어 아래 그룹의 한 항목 — 메뉴 항목과 같은 형태(높이 --row-h + 4 · 아래 구분선 · 사이 0). NavDrawer.Row와 같다(서버 컴포넌트에서는 이 이름으로) */
export declare function NavDrawerRow({ href, icon, children, ...rest }: NavDrawerRowProps): import("react").JSX.Element;
export declare const NavDrawer: typeof NavDrawerRoot & {
    Row: typeof NavDrawerRow;
};
export type HeaderIconLinkProps = DomProps & {
    href: string;
    /** 이름(「장바구니」) — 수는 뒤에 읽는다(「장바구니 4개」) */
    label: string;
    /** 그림 20 */
    icon: ReactElement;
    count?: number;
    /** 좁은 너비(1024 아래)에서 접힌다 — 찜. 견적함 · 장바구니는 남는다 */
    isWideOnly?: boolean;
};
export declare function HeaderIconLink({ href, label, icon, count, isWideOnly, ...rest }: HeaderIconLinkProps): import("react").JSX.Element;
export {};
