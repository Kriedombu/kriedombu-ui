import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type HeadingLevel } from "./Panel.tsx";
export type SummaryPanelProps = DomProps & {
    /** 패널 제목 — 제목(headingLevel, 기본 h2)이자 영역(aside) 이름 */
    title: ReactNode;
    headingLevel?: HeadingLevel;
    /** 제목 아래 번호 등 */
    meta?: ReactNode;
    children?: ReactNode;
    /** 버튼 그룹 — 패널(부모 480 이하)에서 꽉 찬다 */
    footer?: ReactNode;
};
export declare function SummaryPanel({ title, headingLevel, meta, children, footer, ...rest }: SummaryPanelProps): import("react").JSX.Element;
export type AsidePanelProps = DomProps & {
    /** 「주문 요약과 활동」 */
    "aria-label": string;
    children: ReactNode;
};
/** 상세 오른쪽 열 — 카드들을 세로로. 안의 요약 패널은 section이 된다 */
export declare function AsidePanel({ children, ...rest }: AsidePanelProps): import("react").JSX.Element;
export type Activity = {
    /** 누가(사람 이름) — 아바타는 여기에만 */
    who: string;
    /** 무엇을 */
    what: ReactNode;
    /** 언제 — 글 형식은 앱 */
    when: ReactNode;
};
export type ActivityPanelProps = DomProps & {
    /** 카드 제목(headingLevel, 기본 h3) — 없으면 「활동」 */
    title?: string;
    headingLevel?: HeadingLevel;
    /** 최근 것부터 */
    items: readonly Activity[];
    emptyText?: string;
};
export declare function ActivityPanel({ title, headingLevel, items, emptyText, ...rest }: ActivityPanelProps): import("react").JSX.Element;
