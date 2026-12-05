import type { ReactElement, ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type FooterLink } from "../nav/Footer.tsx";
import { type NavItem } from "../nav/TopNav.tsx";
/** 머리글 오른쪽 아이콘 링크(장바구니 · 견적함 — 수가 붙음) */
export type SiteFrameTool = {
    href: string;
    label: string;
    /** 그림 20 */
    icon: ReactElement;
    count?: number;
};
export type SiteFrameProps = DomProps & {
    /** 로고 — 이름 · 첫 화면 주소 · 그림(장식) */
    brand: DomProps & {
        name: string;
        href: string;
        logo?: ReactNode;
    };
    /** 메뉴 — 넓으면 가로 링크, 좁으면 서랍 */
    nav: readonly NavItem[];
    /** 서랍 머리 */
    navTitle: string;
    /** 머리글 오른쪽 아이콘 링크 */
    tools?: readonly SiteFrameTool[];
    /** 라이트 · 다크 단추(기본 보임) */
    themeToggle?: boolean;
    /** 바닥글 — 상호 · 사업자 정보 줄 · 아래 메뉴 */
    footer: {
        lines: readonly string[];
        links?: readonly FooterLink[];
    };
    /** 본문(틀 — ListPage · DetailPage …) */
    children: ReactNode;
};
/** 웹 셸 틀 */
export declare function SiteFrame({ brand, nav, navTitle, tools, themeToggle, footer, children, ...rest }: SiteFrameProps): import("react").JSX.Element;
