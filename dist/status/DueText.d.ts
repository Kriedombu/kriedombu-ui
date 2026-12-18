import { type DomProps } from "../core/dom-props.ts";
import type { IconType } from "./StatusBadge.tsx";
export type DueTextProps = DomProps & {
    text: string;
    /** 기한 앞 · 오늘 · 지남 */
    tone?: "later" | "today" | "over";
    /** 글 앞 그림(14 · 장식 — 읽지 않음) — 없으면(null) 글만 */
    icon?: IconType | null;
};
export declare function DueText({ text, tone, icon: Icon, ...rest }: DueTextProps): import("react").JSX.Element;
