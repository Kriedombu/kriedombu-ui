import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type RailProps = DomProps & {
    title: ReactNode;
    /** 기본 2 */
    headingLevel?: 2 | 3 | 4;
    description?: ReactNode;
    /** 제목 줄 오른쪽(「모두 보기」 링크) */
    action?: ReactNode;
    /** 단추 이름 앞말 — 없으면 글 제목, 그것도 없으면 「슬라이드」 */
    label?: string;
    /** 이전 · 다음 자리 */
    controls?: "header" | "footer";
    /** 이전 · 다음 단추(기본 켬 — 터치에서는 점만) */
    hasControls?: boolean;
    hasDots?: boolean;
    /** 칸마다 li */
    children: ReactNode;
};
export declare function Rail({ title, headingLevel, description, action, label, controls, hasControls, hasDots, children, ...rest }: RailProps): import("react").JSX.Element | null;
