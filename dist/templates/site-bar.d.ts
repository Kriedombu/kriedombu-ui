import { type ReactElement, type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type NavItem } from "../nav/TopNav.tsx";
import { type SiteFrameSettings } from "./site-settings.tsx";
import { type SiteFrameSectionNav } from "./site-section-nav.tsx";
import type { UserMenuGroup } from "./types.ts";
/** 헤더 오른쪽 아이콘 링크(장바구니 · 견적함 — 수가 붙음) */
export type SiteFrameTool = {
    href: string;
    label: string;
    /** 그림 20 */
    icon: ReactElement;
    count?: number;
};
/** 헤더 검색 — 결과 화면 주소로 보내는 GET 폼. 컨테이너 1024부터 헤더 안 넓은 필드, 그 아래는 돋보기 버튼 → 위 드로어 */
export type SiteFrameSearch = {
    /** 결과 화면 주소 — 검색어는 name(기본 q)으로 붙는다 */
    action: string;
    /** 검색 영역 · 필드 · 돋보기 버튼 · 위 드로어 제목의 이름(「상품 검색」) */
    label: string;
    placeholder?: string;
    /** 검색어 이름 — 기본 q */
    name?: string;
};
/** 주요 액션 — 다른 화면으로 가는 solid 버튼 하나(「견적 요청」). 컨테이너 640부터 헤더, 그 아래는 드로어 항목 */
export type SiteFrameAction = {
    label: string;
    href: string;
};
/** 계정 슬롯(로그인한 때) — 이니셜(그림이 있으면 얼굴) + 이름 메뉴 버튼. 항목은 그룹 배열(그룹 사이 구분선).
 *  로그인 전에는 전달하지 않는다(로그인은 메뉴 nav 항목이나 action으로) */
export type SiteFrameAccount = {
    name: string;
    /** 이름 아래 보조 글(드로어 항목 · 접근 가능한 이름) — 역할 · 회사 */
    description?: string;
    /** 얼굴 그림 주소 — 없으면 이니셜 */
    avatar?: string;
    /** 메뉴 항목 그룹 — 링크(href)와 press(onPress — 로그아웃)을 섞을 수 있다 */
    items: readonly UserMenuGroup[];
};
export type SiteBarProps = {
    brand: DomProps & {
        name: string;
        href: string;
        logo?: ReactNode;
    };
    nav: readonly NavItem[];
    navTitle: string;
    navWideFrom: 768 | 1024;
    tools: readonly SiteFrameTool[];
    themeToggle: boolean;
    search?: SiteFrameSearch;
    settings?: SiteFrameSettings;
    sectionNav?: SiteFrameSectionNav;
    action?: SiteFrameAction;
    account?: SiteFrameAccount;
};
/** 웹 셸 헤더 — 슬롯 · 순서 · 좁은 너비 옮김은 템플릿이 정하고 앱은 데이터만 전달한다 */
export declare function SiteBar({ brand, nav, navTitle, navWideFrom, tools, themeToggle, search, settings, sectionNav, action, account, }: SiteBarProps): import("react").JSX.Element;
