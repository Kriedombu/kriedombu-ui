import { type DomProps } from "../core/dom-props.ts";
export type PrintButtonProps = DomProps & {
    label?: string;
    /** 기본은 브라우저 인쇄 창 */
    onPress?: () => void;
};
/** 브라우저 인쇄 — 인쇄에서 빠지는 것은 styles/button.css의 인쇄 규칙 */
export declare function PrintButton({ label, onPress, ...rest }: PrintButtonProps): import("react").JSX.Element;
