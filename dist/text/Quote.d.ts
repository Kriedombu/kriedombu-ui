import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type QuoteSource = {
    /** 「3페이지 원문 보기」 */
    label: string;
    href?: string;
    /** 그 자리로 가는 일(PDF 쪽 · 앵커) — 앱 */
    onPress?: () => void;
};
export type QuoteProps = DomProps & {
    children: ReactNode;
    source?: QuoteSource;
    /** 원문이 사라진 때 */
    isGone?: boolean;
    /** 원문이 사라진 까닭 */
    goneText?: ReactNode;
};
export declare function Quote({ children, source, isGone, goneText, ...rest }: QuoteProps): import("react").JSX.Element;
