import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type RailProps = DomProps & {
    title: ReactNode;
    /** 기본 2 */
    headingLevel?: 2 | 3 | 4;
    /** 제목 아래 보조 글 */
    description?: ReactNode;
    /** 제목 행 오른쪽(「모두 보기」 링크) */
    action?: ReactNode;
    /** 버튼 이름 앞말 — 없으면 글 제목, 그것도 없으면 「슬라이드」 */
    label?: string;
    /** 이전 · 다음 위치 — header 제목 행 오른쪽 · footer 목록 아래(이전 · 점 · 다음) · sides 목록 양 끝 위에 겹침 */
    controls?: "header" | "footer" | "sides";
    /** 항목 너비 — sm 160 · md 200 · lg 240 · full 목록 너비 전체(한 항목씩 — 배너) */
    itemSize?: "sm" | "md" | "lg" | "full";
    /** 이전 · 다음 버튼(기본 켬 — 터치에서는 점만) */
    hasControls?: boolean;
    hasDots?: boolean;
    /** 항목마다 li */
    children: ReactNode;
};
export declare function Rail({ title, headingLevel, description, action, label, controls, itemSize, hasControls, hasDots, children, ...rest }: RailProps): import("react").JSX.Element | null;
