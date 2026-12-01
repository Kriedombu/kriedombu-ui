import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TruncateProps = DomProps & {
    children: string;
    /** 2 이상이면 그 줄 수에서 자른다 */
    lines?: number;
    /** 표 칸의 최대 폭(대런은 칸마다 8-18rem) */
    maxWidth?: string;
    /** 풍선 글 — 기본은 children, null이면 풍선을 달지 않는다(초점 자리도 없음) */
    title?: string | null;
    /** 링크 · 단추 안에 있으면 false — 감싼 것이 초점을 받는다 */
    isFocusable?: boolean;
};
export declare function Truncate({ children, lines, maxWidth, title, isFocusable, ...rest }: TruncateProps): import("react").JSX.Element;
/** 넘치는 낱말을 칸 안에서 끊는다(overflow-wrap: anywhere · word-break: keep-all) */
export declare function Wrap({ children, ...rest }: DomProps & {
    children: ReactNode;
}): import("react").JSX.Element;
