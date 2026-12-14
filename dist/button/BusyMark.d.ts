import { type DomProps } from "../core/dom-props.ts";
export type BusyMarkProps = DomProps & {
    /** 버튼 밖에서 쓸 때 보이는 글 — 있으면 role="status" */
    label?: string;
    /** 꺼도 되는 때 */
    isVisible?: boolean;
};
/** 버튼 안의 스피너 — 아무것도 읽지 않는다(버튼이 읽는다) */
export declare function BusyDot(): import("react").JSX.Element;
export declare function BusyMark({ label, isVisible, ...rest }: BusyMarkProps): import("react").JSX.Element;
