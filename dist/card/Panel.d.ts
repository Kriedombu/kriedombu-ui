import { type ReactNode, type Ref } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type HeadingLevel = 2 | 3 | 4 | 5 | 6;
export type PanelTag = "section" | "div" | "aside";
export declare const InAsideProvider: import("react").Provider<boolean>;
export declare const useInAside: () => boolean;
export type PanelProps = DomProps & {
    /** 묶음 제목 — 제목(heading)으로 찾는다. as="section"이면 구역 이름 */
    title?: ReactNode;
    headingLevel?: HeadingLevel;
    /** 제목 아래 보조 글 */
    description?: ReactNode;
    /** 머리 오른쪽(부모 480 이하에서는 아랫줄로 — 05 40-2) */
    actions?: ReactNode;
    /** 제목이 없을 때의 이름 */
    "aria-label"?: string;
    /** 뿌리 — 기본 div(역할 없음 · 제목으로 찾음). 쪽의 큰 갈래 하나만 구역(region)이 필요하면 section + 이름(05 40-1).
     *  제목 있는 판마다 구역이면 한 페이지에 구역이 열 개 넘게 생겨 랜드마크 목록이 쓸모없어진다(결정 174 D1 · APG Landmark Regions 「region은 아껴」) */
    as?: PanelTag;
    /** 앱이 제목에 초점을 보낼 때 — 주면 제목이 tabIndex=-1 */
    titleRef?: Ref<HTMLHeadingElement>;
    children?: ReactNode;
};
/** 판의 안쪽 — 54 · 53이 같은 머리를 쓴다 */
export declare function PanelFrame({ title, headingLevel, description, actions, as, titleRef, children, slot, className, head, ...rest }: PanelProps & {
    slot?: string;
    className?: string;
    /** 머리를 통째로 바꾼다(53) */
    head?: (titleId: string) => ReactNode;
}): import("react").JSX.Element;
export declare function Panel(props: PanelProps): import("react").JSX.Element;
