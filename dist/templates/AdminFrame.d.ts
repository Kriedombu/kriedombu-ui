import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type Crumb } from "../nav/Breadcrumb.tsx";
import { type SideNavGroup } from "../nav/SideNav.tsx";
import type { UserMenuGroup } from "./types.ts";
/** 아래 자리의 사람(결정 161 G2-1 — 웹 SiteFrameAccount와 한 꼴). items가 있으면 사람 줄이 사용자 메뉴 단추가 된다 */
export type AdminFrameUser = {
    name: string;
    /** 이름 아래 보조 글(이메일 · 역할) — 접근 이름에도 */
    description?: string;
    /** 얼굴 그림 주소 — 없으면 머리글자 */
    avatar?: string;
    /** 사용자 메뉴 항목 묶음(묶음 사이 구분선) — 링크(href · 「내 계정」)와 누름(onPress · 「로그아웃」). 없으면 사람만(눌리지 않음) */
    items?: readonly UserMenuGroup[];
};
export type AdminFrameProps = DomProps & {
    /** 로고 줄 — 이름(접히면 숨은 글) · 그림(장식) */
    brand: DomProps & {
        name: string;
        logo?: ReactNode;
    };
    /** 옆 메뉴 묶음 */
    nav: readonly SideNavGroup[];
    /** 아래 자리의 사람 — 이름 · 보조 · 얼굴 · 사용자 메뉴 항목 */
    user?: AdminFrameUser;
    /** 상단바의 지금 위치 — 마지막은 href 없이 */
    crumbs: readonly Crumb[];
    /** 옆 막대 56으로 접힘(제어) — SideNav isRail */
    isRail?: boolean;
    /** 첫 접힘(비제어) — 앱이 서버에서 쿠키를 읽어 넘기면 첫 그림부터 그 폭(깜박임 없음) */
    defaultIsRail?: boolean;
    /** 접기 · 펼치기를 바꿀 때 — 앱이 쿠키에 적는다(패키지는 저장하지 않음) */
    onRailChange?: (isRail: boolean) => void;
    /** 옆 메뉴의 지금 위치(href) — 안 주면 NavLocation 주소로 가장 구체적인 링크 하나 · null이면 없음 */
    current?: string | null;
    /** 본문(틀 — ListPage · DetailPage …) */
    children: ReactNode;
};
/** 어드민 셸 틀 */
export declare function AdminFrame({ brand, nav, user, crumbs, isRail, defaultIsRail, onRailChange, current, children, ...rest }: AdminFrameProps): import("react").JSX.Element;
