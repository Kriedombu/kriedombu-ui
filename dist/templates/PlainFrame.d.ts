import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type PlainFrameProps = DomProps & {
    children: ReactNode;
};
/** 셸 없는 템플릿 */
export declare function PlainFrame({ children, ...rest }: PlainFrameProps): import("react").JSX.Element;
