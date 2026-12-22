import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type SkeletonProps = DomProps & {
    shape?: "line" | "box" | "circle";
    /** CSS 너비 */
    width?: string;
    /** CSS 높이 — box만(줄 · 원은 무시). 없으면 감싼 칸의 100%라 높이를 정하지 않은 칸에서는 0이 된다 */
    height?: string;
    /** 줄 여럿 — 마지막 줄은 짧다 */
    lines?: number;
};
export declare function Skeleton({ shape, width, height, lines, ...rest }: SkeletonProps): import("react").JSX.Element;
/** 그룹 — 읽는 글 하나, 조각은 모두 장식 */
export declare function SkeletonGroup({ label, children, ...rest }: DomProps & {
    label?: string;
    children: ReactNode;
}): import("react").JSX.Element;
