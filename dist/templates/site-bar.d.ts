import { type ReactElement, type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type NavItem } from "../nav/TopNav.tsx";
import type { UserMenuGroup } from "./types.ts";
/** 머리글 오른쪽 아이콘 링크(장바구니 · 견적함 — 수가 붙음) */
export type SiteFrameTool = {
    href: string;
    label: string;
    /** 그림 20 */
    icon: ReactElement;
    count?: number;
};
/** 머리글 검색(결정 161 G1-2) — 결과 화면 주소로 보내는 GET 폼. 칸 1024부터 머리글 안 넓은 칸, 그 아래는 돋보기 단추 → 위 서랍 */
export type SiteFrameSearch = {
    /** 결과 화면 주소 — 검색어는 name(기본 q)으로 붙는다 */
    action: string;
    /** 검색 구역 · 칸 · 돋보기 단추 · 위 서랍 제목의 이름(「상품 검색」) */
    label: string;
    placeholder?: string;
    /** 검색어 이름 — 기본 q */
    name?: string;
};
/** 주요 행동(결정 161 G1-3) — 다른 화면으로 가는 채운 단추 하나(「견적 요청」). 칸 640부터 머리글, 그 아래는 서랍 줄 */
export type SiteFrameAction = {
    label: string;
    href: string;
};
/** 계정 자리(로그인한 때 — 결정 161 G1-4) — 머리글자(그림이 있으면 얼굴) + 이름 메뉴 단추. 항목은 묶음 배열(묶음 사이 구분선).
 *  로그인 전에는 넘기지 않는다(로그인은 메뉴 nav 항목이나 action으로) */
export type SiteFrameAccount = {
    name: string;
    /** 이름 아래 보조 글(서랍 줄 · 접근 이름) — 역할 · 회사 */
    description?: string;
    /** 얼굴 그림 주소 — 없으면 머리글자 */
    avatar?: string;
    /** 메뉴 항목 묶음 — 링크(href)와 누름(onPress — 로그아웃)을 섞을 수 있다 */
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
    action?: SiteFrameAction;
    account?: SiteFrameAccount;
};
/** 웹 셸 머리글 — 자리 · 순서 · 좁은 폭 옮김은 틀이 정하고 앱은 자료만 넘긴다 */
export declare function SiteBar({ brand, nav, navTitle, navWideFrom, tools, themeToggle, search, action, account, }: SiteBarProps): import("react").JSX.Element;
