import type { ReactNode } from "react";
import { type BannerAction } from "../card/Banner.tsx";
import { type DomProps } from "../core/dom-props.ts";
import { type FooterLink } from "../nav/Footer.tsx";
import { type NavItem } from "../nav/TopNav.tsx";
import { type SiteFrameAccount, type SiteFrameAction, type SiteFrameSearch, type SiteFrameTool } from "./site-bar.tsx";
export type { SiteFrameAccount, SiteFrameAction, SiteFrameSearch, SiteFrameTool, } from "./site-bar.tsx";
/** 머리글 위 띠(결정 161 G1-6) — 55 Banner strip 자료. 사이트 공지 · 체험 안내처럼 모든 쪽에 같은 한 줄 */
export type SiteFrameTop = {
    /** 띠의 이름(role="note" — 「사이트 안내」) */
    label: string;
    /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 풍선 */
    text: string;
    /** 좁은 글(부모 640 이하) */
    shortText?: string;
    action?: BannerAction;
};
/** 바닥글 링크 한 열(결정 161 G1-5) — 열 제목 + 링크(GOV.UK footer navigation) */
export type SiteFrameFooterGroup = {
    title: string;
    links: readonly FooterLink[];
};
/** 바닥글(결정 161 G1-5 다) — 위에서부터 여러 열 링크 → 로고 줄 → 글 줄, 맨 아래 하단 메뉴 */
export type SiteFrameFooter = {
    /** 상호 · 사업자 정보 줄 */
    lines: readonly string[];
    /** 하단 메뉴(이용약관 · 개인정보 처리방침) */
    links?: readonly FooterLink[];
    /** 로고 줄 — 머리글 로고(brand의 그림 + 이름)를 글 줄 위에 한 번 더 */
    logo?: boolean;
    /** 여러 열 링크 — 열마다 제목 + 링크. 좁으면 틀이 열 수를 줄인다 */
    groups?: readonly SiteFrameFooterGroup[];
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
    /** 가로 메뉴가 보이기 시작하는 칸 폭(기본 1024). 이 아래는 메뉴 · 모드 · 계정이 서랍으로 간다 */
    navWideFrom?: 768 | 1024;
    /** 머리글 오른쪽 아이콘 링크 */
    tools?: readonly SiteFrameTool[];
    /** 라이트 · 다크 단추(기본 보임 — 좁으면 서랍 줄) */
    themeToggle?: boolean;
    /** 머리글 검색 — 넓으면 칸, 좁으면 돋보기 → 위 서랍 */
    search?: SiteFrameSearch;
    /** 주요 행동 — 채운 단추 하나(칸 640부터 머리글, 아래는 서랍 줄) */
    action?: SiteFrameAction;
    /** 계정 메뉴(로그인한 때) — 머리글자 + 이름 메뉴 단추 */
    account?: SiteFrameAccount;
    /** 머리글 위 띠 — 붙은 머리글 밖, 내리면 사라짐 */
    top?: SiteFrameTop;
    /** 바닥글 — 여러 열 링크 · 로고 줄 · 상호 · 사업자 정보 줄 · 하단 메뉴 */
    footer: SiteFrameFooter;
    /** 본문(틀 — ListPage · DetailPage …) */
    children: ReactNode;
};
/** 웹 셸 틀 */
export declare function SiteFrame({ brand, nav, navTitle, navWideFrom, tools, themeToggle, search, action, account, top, footer, children, ...rest }: SiteFrameProps): import("react").JSX.Element;
