import { type DomProps } from "../core/dom-props.ts";
import type { IconType } from "./StatusBadge.tsx";
export type DueTextProps = DomProps & {
    text: string;
    /** 기한 앞 · 오늘 · 지남 */
    tone?: "later" | "today" | "over";
    icon?: IconType | null;
};
export declare function DueText({ text, tone, icon: Icon, ...rest }: DueTextProps): import("react").JSX.Element;
