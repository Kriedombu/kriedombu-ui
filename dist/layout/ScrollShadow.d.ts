import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ScrollShadowProps = DomProps & {
    orientation?: "horizontal" | "vertical";
    /** 바램 너비(HeroUI 기본 40을 24로) */
    size?: number;
    /** 오른쪽 끝 열이 붙어 있으면 start — 오른쪽은 바래지 않고 붙은 열의 그림자가 대신한다 */
    fadeEdge?: "both" | "start";
    /** 있으면 키로 스크롤하는 영역(role="region") — 넘칠 때만 Tab이 선다 */
    label?: string;
    children: ReactNode;
};
export declare function ScrollShadow({ orientation, size, fadeEdge, label, children, ...rest }: ScrollShadowProps): import("react").JSX.Element;
