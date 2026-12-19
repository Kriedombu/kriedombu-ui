import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type EmptyStateProps = DomProps & {
    title: ReactNode;
    description?: ReactNode;
    /** 덧붙임 — 안내 줄 */
    children?: ReactNode;
    /** 버튼 하나나 둘 — 앞이 주된 것 */
    actions?: ReactNode;
    /** box(기본)는 점선 상자 · card는 Panel과 같은 서피스(바탕 · 실선 · radius — 패널 사이의 빈 칸) · line은 점선 없이 한 문장 */
    variant?: "box" | "card" | "line";
    /** 제목을 heading으로 */
    level?: 2 | 3 | 4 | 5 | 6;
};
export declare function EmptyState({ title, description, children, actions, variant, level, ...rest }: EmptyStateProps): import("react").JSX.Element;
