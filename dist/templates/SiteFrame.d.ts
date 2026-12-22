import type { ReactNode } from "react";
import { type BannerAction } from "../card/Banner.tsx";
import { type DomProps } from "../core/dom-props.ts";
import { type BottomNavProps } from "../nav/BottomNav.tsx";
import { type FooterLink } from "../nav/Footer.tsx";
import { type NavItem } from "../nav/TopNav.tsx";
import { type SiteFrameAccount, type SiteFrameAction, type SiteFrameSearch, type SiteFrameTool } from "./site-bar.tsx";
import type { SiteFrameSectionNav } from "./site-section-nav.tsx";
import type { SiteFrameSettings } from "./site-settings.tsx";
export type { SiteFrameSectionNav, SiteFrameSectionNavGroup, } from "./site-section-nav.tsx";
export type { SiteFrameSettingGroup, SiteFrameSettingOption, SiteFrameSettings, } from "./site-settings.tsx";
export type { SiteFrameAccount, SiteFrameAction, SiteFrameSearch, SiteFrameTool, } from "./site-bar.tsx";
/** 헤더 위 밴드 — 55 Banner strip 데이터. 사이트 공지 · 체험 안내처럼 모든 페이지에 같은 한 줄 */
export type SiteFrameTop = {
    /** 밴드의 이름(role="region" — 「사이트 안내」 · 랜드마크 밖에 글이 남지 않게) */
    label: string;
    /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 툴팁 */
    text: string;
    /** 좁은 글(부모 640 이하) */
    shortText?: string;
    action?: BannerAction;
};
/** 푸터 링크 한 열 — 열 제목 + 링크(GOV.UK footer navigation) */
export type SiteFrameFooterGroup = {
    title: string;
    links: readonly FooterLink[];
};
/** 푸터 — 위에서부터 여러 열 링크 → 로고 행 → 글 행, 맨 아래 하단 메뉴 */
export type SiteFrameFooter = {
    /** 상호 · 사업자 정보 줄 */
    lines: readonly string[];
    /** 하단 메뉴(이용약관 · 개인정보 처리방침) */
    links?: readonly FooterLink[];
    /** 로고 행 — 헤더 로고(brand의 그림 + 이름)를 글 행 위에 한 번 더 */
    logo?: boolean;
    /** 여러 열 링크 — 열마다 제목 + 링크. 좁으면 템플릿이 열 수를 줄인다 */
    groups?: readonly SiteFrameFooterGroup[];
};
export type SiteFrameProps = DomProps & {
    /** 로고 — 이름 · 첫 화면 주소 · 그림(장식) */
    brand: DomProps & {
        name: string;
        href: string;
        logo?: ReactNode;
    };
    /** 메뉴 — 넓으면 가로 링크, 좁으면 드로어 */
    nav: readonly NavItem[];
    /** 드로어 헤더 */
    navTitle: string;
    /** 가로 메뉴가 보이기 시작하는 컨테이너 너비(기본 1024). 이 아래는 메뉴 · 모드 · 계정이 드로어로 간다 */
    navWideFrom?: 768 | 1024;
    /** 헤더 오른쪽 아이콘 링크 */
    tools?: readonly SiteFrameTool[];
    /** 라이트 · 다크 버튼(기본 보임 — 좁으면 드로어 항목) */
    themeToggle?: boolean;
    /** 헤더 검색 — 넓으면 필드, 좁으면 돋보기 → 위 드로어 */
    search?: SiteFrameSearch;
    /** 보기 설정 — 헤더 아이콘 버튼 → 팝오버(좁으면 드로어 안 같은 묶음). 선택지는 주소를 바꾸는 링크(기록을 더하지 않음 · 스크롤 그대로) — 데이터만 받는다 */
    settings?: SiteFrameSettings;
    /** 영역 문서 메뉴 — 좁은 너비의 메뉴 드로어 안 주 메뉴 아래(지금 영역의 문서 목록 · 묶음은 접힘, 지금 위치를 품은 묶음만 펼침). 넓은 너비의 문서 사이드바는 화면이 그린다 — 데이터만 받는다 */
    sectionNav?: SiteFrameSectionNav;
    /** 주요 액션 — solid 버튼 하나(컨테이너 640부터 헤더, 아래는 드로어 항목) */
    action?: SiteFrameAction;
    /** 계정 메뉴(로그인한 때) — 이니셜 + 이름 메뉴 버튼 */
    account?: SiteFrameAccount;
    /** 헤더 위 밴드 — 붙은 헤더 밖, 내리면 사라짐 */
    top?: SiteFrameTop;
    /** 푸터 — 여러 열 링크 · 로고 행 · 상호 · 사업자 정보 줄 · 하단 메뉴 */
    footer: SiteFrameFooter;
    /** 아래 내비게이션 바(123 BottomNav) — 좁은 너비(navWideFrom 아래)에서 화면 아래에 붙는 내비게이션 바(항목 셋에서 다섯). 넓으면 숨고 위 가로 메뉴가 대신한다.
     *  막대 높이만큼 문서 끝 여백이 늘어 마지막 내용이 가리지 않는다 */
    bottomNav?: BottomNavProps;
    /** 본문(템플릿 — ListPage · DetailPage …) */
    children: ReactNode;
};
/** 웹 셸 템플릿 */
export declare function SiteFrame({ brand, nav, navTitle, navWideFrom, tools, themeToggle, search, settings, sectionNav, action, account, top, footer, bottomNav, children, ...rest }: SiteFrameProps): import("react").JSX.Element;
