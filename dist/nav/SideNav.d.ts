import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type SideNavLink = {
    href: string;
    label: string;
};
export type SideNavItem = SideNavLink & {
    /** 그림 20 */
    icon: ReactNode;
    /** 있으면 펼치는 묶음(Branch) */
    children?: readonly SideNavLink[];
};
export type SideNavGroup = {
    title?: string;
    items: readonly SideNavItem[];
};
export type SideNavProps = DomProps & {
    items: readonly SideNavGroup[];
    /** 56으로 접힘 — 앱이 쿠키에 적어 첫 그림부터 맞춘다 */
    isRail?: boolean;
    defaultIsRail?: boolean;
    onRailChange?: (isRail: boolean) => void;
    /** 지금 주소 — 안 주면 지금 주소로 고른다(가장 구체적인 하나) */
    current?: string | null;
    /** 셸을 감싼 칸이 이 폭 아래면 메뉴 단추 + 서랍 */
    wideFrom?: 768 | 1024;
    /** 로고 줄의 이름 — 접히면 숨은 글 */
    brand?: ReactNode;
    /** 로고 줄의 그림(장식) — 펼침 · 접힘 모두 보임 */
    logo?: ReactNode;
    /** 아래 자리(사용자 메뉴) */
    footer?: ReactNode;
    /** nav 이름 — 기본 nav.main */
    label?: string;
};
export type SideNavRootProps = SideNavProps & {
    children: ReactNode;
};
/** 뿌리 — 옆 막대 · 메뉴 단추 · 접기 단추가 한 상태를 나눈다. SideNav.Root와 같다(서버 컴포넌트에서는 이 이름으로 — D6) */
export declare function SideNavRoot({ children, ...props }: SideNavRootProps): import("react").JSX.Element;
/** 아래 자리 안에서 — 그 판이 접혔는가(판 밖이면 false). 패키지 안쪽 전용(진입점에서 내보내지 않음) */
export declare const useSideFootRail: () => boolean;
declare function SideNavBase(props: Partial<SideNavProps>): import("react").JSX.Element;
/** 좁은 폭의 메뉴 단추 — 왼쪽 서랍 288에 늘 펼친 판. 링크를 누르면 닫힌다. SideNav.Trigger와 같다 */
export declare function SideNavTrigger(rest: DomProps): import("react").JSX.Element;
/** 상단바 접기 · 펼치기 단추 — 넓은 폭에서만. SideNav.RailToggle과 같다 */
export declare function SideNavRailToggle(rest: DomProps): import("react").JSX.Element;
export declare const SideNav: typeof SideNavBase & {
    Root: typeof SideNavRoot;
    Trigger: typeof SideNavTrigger;
    RailToggle: typeof SideNavRailToggle;
};
export {};
