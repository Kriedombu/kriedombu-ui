import { type DomProps } from "../core/dom-props.ts";
import type { IconType } from "../status/StatusBadge.tsx";
export type BottomNavItem = {
    /** 갈 주소 — 앱 링크(AppLink) */
    href: string;
    /** 아이콘 아래 이름(짧게 — 한 낱말) */
    label: string;
    /** 아이콘 컴포넌트 — 24 · aria-hidden으로 그린다 */
    icon: IconType;
    /** 아이콘 위 겹친 수(70 CountBadge) — 0이면 없음. 읽는 이름은 「장바구니 3개」 */
    count?: number;
};
export type BottomNavProps = DomProps & {
    /** nav 이름(「주요 메뉴」) */
    label: string;
    /** 항목 셋에서 다섯 — 밖이면 개발 때 던진다(둘 이하는 탭 · 여섯 이상은 드로어 메뉴) */
    items: readonly BottomNavItem[];
    /** 지금 주소 — 안 주면 지금 주소로 고른다(80 NavLinks · 81 SideNav의 current와 같음) */
    current?: string | null;
};
/** 아래 내비게이션 바 — SiteFrame bottomNav 칸이 그린다 */
export declare function BottomNav({ label, items, current, ...rest }: BottomNavProps): import("react").JSX.Element;
