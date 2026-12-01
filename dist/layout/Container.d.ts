import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ContainerSize = "page" | "wide" | "text" | "form" | "full";
export type ContainerTag = "div" | "main" | "section" | "article" | "header" | "footer";
export type ContainerProps = DomProps & {
    /** 최대 폭 — page 1200 · wide 880 · text 688 · form 448 · full 없음. 좌우 --gut이 그 안에 든다(05 40-25) */
    size?: ContainerSize;
    as?: ContainerTag;
    children: ReactNode;
};
/** 쪽 폭과 좌우 여백 — 이름 kui의 컨테이너를 연다(안의 부품이 이 폭으로 바뀐다). 위아래 여백은 화면이 준다 */
export declare function Container({ size, as: Tag, children, ...rest }: ContainerProps): import("react").JSX.Element;
export type StackGap = "section" | "card" | "item";
export type StackProps = DomProps & {
    /** section --sec · card --card-p · item --k */
    gap?: StackGap;
    children: ReactNode;
};
/** 세로 쌓기 */
export declare function Stack({ gap, children, ...rest }: StackProps): import("react").JSX.Element;
export type RowProps = DomProps & {
    /** item --k · tight 8 */
    gap?: "item" | "tight";
    align?: "start" | "center" | "end" | "baseline" | "stretch";
    justify?: "start" | "center" | "end" | "between";
    /** 넘치면 다음 줄로(기본) */
    isWrap?: boolean;
    children: ReactNode;
};
/** 가로 줄 */
export declare function Row({ gap, align, justify, isWrap, children, ...rest }: RowProps): import("react").JSX.Element;
