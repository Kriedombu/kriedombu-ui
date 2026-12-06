import { type DomProps } from "../core/dom-props.ts";
export type StatusTab = {
    label: string;
    href: string;
    isCurrent?: boolean;
    /** 글 안에 적는다(「승인 대기 5」) — 0도 적는다 */
    count?: number;
};
export type StatusTabsProps = DomProps & {
    /** 묶음 이름(「주문 상태」) */
    label: string;
    items: readonly StatusTab[];
    /** 조건을 바꿔도 보던 자리에 머문다 */
    scroll?: boolean;
    /** 기록을 더하지 않고 바꾼다(05 70-7). 뒤로 가기로 앞 조건에 가게 하려면 `false` */
    replace?: boolean;
    /** 줄을 바꾼다(기본). `false`면 한 줄 — 넘치면 칩 줄이 제 안에서 가로로 스크롤한다(높이가 정해진 막대 · 좁은 머리 줄) */
    wrap?: boolean;
};
/** 서버 컴포넌트에서도 그린다 */
export declare function StatusTabs({ label, items, scroll, replace, wrap, ...rest }: StatusTabsProps): import("react").JSX.Element | null;
