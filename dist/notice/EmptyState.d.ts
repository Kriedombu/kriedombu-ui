import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type EmptyStateProps = DomProps & {
    title: ReactNode;
    description?: ReactNode;
    /** 덧붙임 — 안내 줄 */
    children?: ReactNode;
    /** 단추 하나나 둘 — 앞이 주된 것 */
    actions?: ReactNode;
    /** line은 점선 없이 한 문장 */
    variant?: "box" | "line";
    /** 제목을 heading으로 */
    level?: 2 | 3 | 4 | 5 | 6;
};
export declare function EmptyState({ title, description, children, actions, variant, level, ...rest }: EmptyStateProps): import("react").JSX.Element;
