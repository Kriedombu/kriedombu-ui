import { type ReactNode, type Ref } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type HeadingLevel = 2 | 3 | 4 | 5 | 6;
export type PanelTag = "section" | "div" | "aside";
export declare const InAsideProvider: import("react").Provider<boolean>;
export declare const useInAside: () => boolean;
export type PanelProps = DomProps & {
    /** 묶음 제목 — 있으면 구역 이름 */
    title?: ReactNode;
    headingLevel?: HeadingLevel;
    /** 제목 아래 보조 글 */
    description?: ReactNode;
    /** 머리 오른쪽(부모 480 이하에서는 아랫줄로 — 05 40-2) */
    actions?: ReactNode;
    /** 제목이 없을 때의 이름 */
    "aria-label"?: string;
    /** 뿌리. div는 이름이 있어도 역할이 없다(05 40-1) */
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
