import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type Crumb } from "../nav/Breadcrumb.tsx";
import { type SideNavGroup } from "../nav/SideNav.tsx";
import type { UserMenuGroup } from "./types.ts";
/** 아래 영역의 사람(웹 SiteFrameAccount와 같은 형태). items가 있으면 사람 행이 사용자 메뉴 버튼이 된다 */
export type AdminFrameUser = {
    name: string;
    /** 이름 아래 보조 글(이메일 · 역할) — 접근 가능한 이름에도 */
    description?: string;
    /** 얼굴 그림 주소 — 없으면 이니셜 */
    avatar?: string;
    /** 사용자 메뉴 항목 그룹(그룹 사이 구분선) — 링크(href · 「내 계정」)와 press(onPress · 「로그아웃」). 없으면 사람만(눌리지 않음) */
    items?: readonly UserMenuGroup[];
};
export type AdminFrameProps = DomProps & {
    /** 로고 행 — 이름(접히면 숨은 글) · 그림(장식) */
    brand: DomProps & {
        name: string;
        logo?: ReactNode;
    };
    /** 사이드 내비게이션 그룹 */
    nav: readonly SideNavGroup[];
    /** 아래 영역의 사람 — 이름 · 보조 · 얼굴 · 사용자 메뉴 항목 */
    user?: AdminFrameUser;
    /** 상단 바의 지금 위치 — 마지막은 href 없이 */
    crumbs: readonly Crumb[];
    /** 사이드바 56으로 접힘(제어) — SideNav isRail */
    isRail?: boolean;
    /** 첫 접힘(비제어) — 앱이 서버에서 쿠키를 읽어 전달하면 첫 렌더부터 그 너비(깜박임 없음) */
    defaultIsRail?: boolean;
    /** 접기 · 펼치기를 바꿀 때 — 앱이 쿠키에 적는다(패키지는 저장하지 않음) */
    onRailChange?: (isRail: boolean) => void;
    /** 사이드 내비게이션의 지금 위치(href) — 안 주면 NavLocation 주소로 가장 구체적인 링크 하나 · null이면 없음 */
    current?: string | null;
    /** 본문(템플릿 — ListPage · DetailPage …) */
    children: ReactNode;
};
/** 어드민 셸 템플릿 */
export declare function AdminFrame({ brand, nav, user, crumbs, isRail, defaultIsRail, onRailChange, current, children, ...rest }: AdminFrameProps): import("react").JSX.Element;
