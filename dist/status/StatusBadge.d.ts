import type { ComponentType, ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type IconType = ComponentType<{
    size?: number | string;
    "aria-hidden"?: boolean | "true" | "false";
}>;
/** info는 진행 · 안내 */
export type StatusTone = "info" | "success" | "warning" | "danger" | "neutral";
export type StatusBadgeProps = DomProps & {
    tone?: StatusTone;
    /** 뜻 있는 아이콘(상자 · 트럭)으로 바꾼다 — 12로 그림. 원 · 세모는 권하지 않는다. null이면 없음 */
    icon?: IconType | null;
    children: ReactNode;
};
export declare function StatusBadge({ tone, icon: Icon, children, ...rest }: StatusBadgeProps): import("react").JSX.Element;
/** 꼬리표 — 상태가 아닌 짧은 말(분류 · 날짜 · 횟수) */
export declare function Tag({ children, ...rest }: DomProps & {
    children: ReactNode;
}): import("react").JSX.Element;
