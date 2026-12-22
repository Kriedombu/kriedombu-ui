import type { ComponentType, ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type IconType = ComponentType<{
    size?: number | string;
    "aria-hidden"?: boolean | "true" | "false";
}>;
/** 배지 크기 — Polaris Badge size(base · large · large-100)처럼 세 단계 */
export type StatusBadgeSize = "md" | "lg" | "xl";
/** info는 진행 · 안내 */
export type StatusTone = "info" | "success" | "warning" | "danger" | "neutral";
export type StatusBadgeProps = DomProps & {
    tone?: StatusTone;
    /** 뜻 있는 아이콘(상자 · 트럭)으로 바꾼다 — 12로 그림. 원 · 세모는 권하지 않는다. null이면 없음 */
    icon?: IconType | null;
    /** 크기 — md(기본 · 칩 크기) · lg(본문 글 크기 · 아이콘 16) · xl(멀리서 읽는 상태 밴드 · 사이니지 — 글 28 굵게 · 아이콘 글 크기) */
    size?: StatusBadgeSize;
    children: ReactNode;
};
export declare function StatusBadge({ tone, icon: Icon, size, children, ...rest }: StatusBadgeProps): import("react").JSX.Element;
/** 태그 — 상태가 아닌 짧은 말(분류 · 날짜 · 횟수) */
export declare function Tag({ children, ...rest }: DomProps & {
    children: ReactNode;
}): import("react").JSX.Element;
