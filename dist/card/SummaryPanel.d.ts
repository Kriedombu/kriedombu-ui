import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type HeadingLevel } from "./Panel.tsx";
export type SummaryPanelProps = DomProps & {
    title: ReactNode;
    headingLevel?: HeadingLevel;
    /** 제목 아래 번호 등 */
    meta?: ReactNode;
    children?: ReactNode;
    /** 단추 줄 — 판(부모 480 이하)에서 꽉 찬다 */
    footer?: ReactNode;
    /** 두 열일 때 머리글 아래에 붙어 따라온다. 판이 화면보다 길면 따라오지 않는다(05 40-16) */
    isSticky?: boolean;
};
export declare function SummaryPanel({ title, headingLevel, meta, children, footer, isSticky, ...rest }: SummaryPanelProps): import("react").JSX.Element;
export type AsidePanelProps = DomProps & {
    /** 「주문 요약과 활동」 */
    "aria-label": string;
    children: ReactNode;
};
/** 상세 오른쪽 열 — 카드들을 세로로. 안의 요약 판은 section이 된다 */
export declare function AsidePanel({ children, ...rest }: AsidePanelProps): import("react").JSX.Element;
export type Activity = {
    /** 누가(사람 이름) — 얼굴 사진은 여기에만 */
    who: string;
    /** 무엇을 */
    what: ReactNode;
    /** 언제 — 글 꼴은 앱 */
    when: ReactNode;
};
export type ActivityPanelProps = DomProps & {
    title?: string;
    headingLevel?: HeadingLevel;
    /** 최근 것부터 */
    items: readonly Activity[];
    emptyText?: string;
};
export declare function ActivityPanel({ title, headingLevel, items, emptyText, ...rest }: ActivityPanelProps): import("react").JSX.Element;
