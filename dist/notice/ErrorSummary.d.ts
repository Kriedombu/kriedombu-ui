import { type Ref } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ErrorSummaryItem = {
    key: string;
    label: string;
    message: string;
    /** 칸의 앵커(#id) — 자바스크립트 없이도 칸으로 간다 */
    href: string;
};
export type ErrorSummaryProps = DomProps & {
    ref?: Ref<HTMLDivElement>;
    items: readonly ErrorSummaryItem[];
    title?: string;
    hint?: string;
    /** 그 칸에 초점 — 없으면 href의 요소로 */
    onGo?: (key: string) => void;
};
export declare function ErrorSummary({ ref, items, title, hint, onGo, ...rest }: ErrorSummaryProps): import("react").JSX.Element | null;
