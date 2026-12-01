import { type DomProps } from "../core/dom-props.ts";
export type CodeProps = DomProps & {
    children: string;
    /** 고정폭 글꼴의 넓은 한글 빈칸을 좁힌다(word-spacing -0.32em) */
    isKorean?: boolean;
};
export declare function Code({ children, isKorean, ...rest }: CodeProps): import("react").JSX.Element;
export type KbdProps = DomProps & {
    children: string;
};
export declare function Kbd({ children, ...rest }: KbdProps): import("react").JSX.Element;
