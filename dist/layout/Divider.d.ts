import { type DomProps } from "../core/dom-props.ts";
export type DividerProps = DomProps & {
    orientation?: "horizontal" | "vertical";
    /** 뜻 없는 선이면 읽지 않는다(role="none") — 그룹을 나누는 뜻이 있으면 false */
    isDecorative?: boolean;
};
export declare function Divider({ orientation, isDecorative, ...rest }: DividerProps): import("react").JSX.Element;
