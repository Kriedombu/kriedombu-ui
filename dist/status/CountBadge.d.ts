import { type ReactElement } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type CountBadgeProps = DomProps & {
    count: number;
    /** 넘으면 「{max}+」 */
    max?: number;
    placement?: "inline" | "overlap";
};
export type CountBadgeAnchorProps = DomProps & Pick<CountBadgeProps, "count" | "max"> & {
    /** 아이콘 버튼 · 링크 하나 */
    children: ReactElement<{
        id?: string;
        "aria-labelledby"?: string;
    }>;
    /** 이름 뒤에 읽는 글 */
    label?: (count: number) => string;
};
declare function Badge({ count, max, placement, ...rest }: CountBadgeProps): import("react").JSX.Element | null;
/** 아이콘 버튼 · 링크에 겹친다 — 이름 뒤에 개수를 잇는다(제 이름 + 숨은 글) */
export declare function CountBadgeAnchor({ count, max, label, children, ...rest }: CountBadgeAnchorProps): import("react").JSX.Element;
export declare const CountBadge: typeof Badge & {
    Anchor: typeof CountBadgeAnchor;
};
export {};
