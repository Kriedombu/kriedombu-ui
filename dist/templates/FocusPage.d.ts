import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type FocusPageProps = DomProps & {
    /** 한 열(로고 줄 · 판) — 사이 16(W2 판정 4) */
    children: ReactNode;
} & ({
    /** center 가운데 한 열(기본) · split 소개와 반반 */
    layout?: "center";
    aside?: never;
} | {
    layout: "split";
    /** 소개 칸 — 이름(section의 aria-label)과 내용 */
    aside: DomProps & {
        label: string;
        children: ReactNode;
    };
});
/** 가운데 한 장 틀 — 셸 없는 틀(PlainFrame) 안에 둔다 */
export declare function FocusPage({ layout, aside, children, ...rest }: FocusPageProps): import("react").JSX.Element;
