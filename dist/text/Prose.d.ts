import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ProseProps = DomProps & {
    children: ReactNode;
};
declare function ProseRoot({ children, ...rest }: ProseProps): import("react").JSX.Element;
/** 줄바꿈을 그대로(메일 초안 · 공지 본문) */
declare function Pre({ children, ...rest }: DomProps & {
    children: string;
}): import("react").JSX.Element;
/** 글 표 — 좁으면 가로로 스크롤한다(넘칠 때만 Tab이 서는 영역). 헤더 셀의 scope는 앱이 단다 */
declare function Table({ label, children, ...rest }: DomProps & {
    label: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare const Prose: typeof ProseRoot & {
    Pre: typeof Pre;
    Table: typeof Table;
};
export {};
