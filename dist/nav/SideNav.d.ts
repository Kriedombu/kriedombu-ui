import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type SideNavLink = {
    href: string;
    label: string;
    /** 이름 아래 보조 글(Atlassian side-nav-items description) — 예 「관리자만」. 접힌 사이드바에서는 숨은 글(설명으로 읽힘) */
    description?: string;
    /** 흐리게 · 이동하지 않음 — 포커스는 받고 「사용할 수 없음」으로 읽힌다(aria-disabled · APG 「비활성 항목은 포커스를 받아야 찾는다」).
     *  이유를 description에 적는다(Carbon disabled states · Smashing 「Explain why a feature is disabled」). 사용자가 바꿀 수 없는 권한이면 항목을 빼는 편이 낫다(Carbon) */
    isDisabled?: boolean;
};
export type SideNavItem = SideNavLink & {
    /** 그림 20 */
    icon: ReactNode;
    /** 있으면 펼치는 그룹(Branch) — 그룹 버튼에는 description · isDisabled를 그리지 않는다(하위 항목에 준다) */
    children?: readonly SideNavLink[];
};
export type SideNavGroup = {
    title?: string;
    items: readonly SideNavItem[];
};
export type SideNavProps = DomProps & {
    /** 메뉴 그룹 목록 — 그룹마다 제목(있으면 묶음 이름)과 항목, 항목에 children이 있으면 펼치는 그룹 */
    items: readonly SideNavGroup[];
    /** 56으로 접힘 — 앱이 쿠키에 적어 첫 렌더부터 맞춘다 */
    isRail?: boolean;
    defaultIsRail?: boolean;
    onRailChange?: (isRail: boolean) => void;
    /** 지금 주소 — 안 주면 지금 주소로 고른다(가장 구체적인 하나) */
    current?: string | null;
    /** 셸을 감싼 컨테이너가 이 너비 아래면 메뉴 버튼 + 드로어 */
    wideFrom?: 768 | 1024;
    /** 로고 행의 이름 — 접히면 숨은 글 */
    brand?: ReactNode;
    /** 로고 행의 그림(장식) — 펼침 · 접힘 모두 보임 */
    logo?: ReactNode;
    /** 아래 슬롯(사용자 메뉴) */
    footer?: ReactNode;
    /** nav 이름 — 기본 nav.main */
    label?: string;
};
export type SideNavRootProps = SideNavProps & {
    children: ReactNode;
};
/** 루트 — 사이드바 · 메뉴 버튼 · 접기 버튼이 한 상태를 나눈다. SideNav.Root와 같다(서버 컴포넌트에서는 이 이름으로) */
export declare function SideNavRoot({ children, ...props }: SideNavRootProps): import("react").JSX.Element;
/** 아래 슬롯 안에서 — 그 패널이 접혔는가(패널 밖이면 false). 패키지 안쪽 전용(진입점에서 내보내지 않음) */
export declare const useSideFootRail: () => boolean;
declare function SideNavBase(props: Partial<SideNavProps>): import("react").JSX.Element;
/** 좁은 너비의 메뉴 버튼 — 왼쪽 드로어 288에 늘 펼친 패널. 링크를 누르면 닫힌다. SideNav.Trigger와 같다 */
export declare function SideNavTrigger(rest: DomProps): import("react").JSX.Element;
/** 상단 바 접기 · 펼치기 버튼 — 넓은 너비에서만. SideNav.RailToggle과 같다 */
export declare function SideNavRailToggle(rest: DomProps): import("react").JSX.Element;
export declare const SideNav: typeof SideNavBase & {
    Root: typeof SideNavRoot;
    Trigger: typeof SideNavTrigger;
    RailToggle: typeof SideNavRailToggle;
};
export {};
