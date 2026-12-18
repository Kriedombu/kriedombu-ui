import { type NavItem } from "../nav/TopNav.tsx";
export type SiteFrameSectionNavGroup = {
    /** 묶음 이름 — 있으면 접는 묶음(지금 위치를 품으면 펼침), 없으면 줄만 */
    label?: string;
    items: readonly NavItem[];
};
export type SiteFrameSectionNav = {
    /** 메뉴(nav)의 이름이자 머리 글 — 지금 영역(「컴포넌트」) */
    label: string;
    groups: readonly SiteFrameSectionNavGroup[];
};
/** 드로어 안 영역 문서 메뉴 */
export declare function SiteSectionNav({ nav }: {
    nav: SiteFrameSectionNav;
}): import("react").JSX.Element;
