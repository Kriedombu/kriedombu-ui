import { type DomProps } from "../core/dom-props.ts";
export type BusyMarkProps = DomProps & {
    /** 단추 밖에서 쓸 때 보이는 글 — 있으면 role="status" */
    label?: string;
    /** 꺼도 되는 때 */
    isVisible?: boolean;
};
/** 단추 안의 도는 표시 — 아무것도 읽지 않는다(단추가 읽는다) */
export declare function BusyDot(): import("react").JSX.Element;
export declare function BusyMark({ label, isVisible, ...rest }: BusyMarkProps): import("react").JSX.Element;
