import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type CellLinkProps = DomProps & {
    /** 갈 주소 — 미리 불러오기(prefetch) 없는 앱 링크 */
    href: string;
    /** 보이는 글 — 한 줄 말줄임(18rem) */
    children: string;
    /** 잘렸을 때 툴팁 글(기본 children). title 속성은 쓰지 않는다(05 30-1) */
    title?: string;
    /** 행마다 같은 글이면 항목 이름을 넣은 접근 가능한 이름 */
    label?: string;
    /** 기록을 더하지 않고 바꾼다 — 같은 화면 안 조건(05 70-7 · 3A 줄 바꿈). 위치도 지킨다(scroll 없음 — 37 · 38 · 41과 같음). 기본은 기록을 더함(상세로 가는 이름 링크) */
    replace?: boolean;
};
/** 이름 셀 링크 — 미리 불러오기를 끈다(목록만 열어도 「조회」 기록이 남던 것 — 대런 :291) */
export declare function CellLink({ href, children, title, label, replace, ...rest }: CellLinkProps): import("react").JSX.Element;
/** 한 줄 말줄임(최대 16rem) — 잘렸을 때만 툴팁, 포커스를 받아 키보드로도 연다 */
export declare function CellText({ children, maxWidth, ...rest }: DomProps & {
    children: string;
    maxWidth?: string;
}): import("react").JSX.Element;
/** 두 줄 셀 — 첫 줄 본문, 둘째 줄 보조(줄바꿈이 기본, isSubTruncated면 말줄임) */
export declare function CellStack({ children, sub, isSubTruncated, ...rest }: DomProps & {
    children: ReactNode;
    sub?: ReactNode;
    isSubTruncated?: boolean;
}): import("react").JSX.Element;
/** 값 + 셀 오른쪽 끝의 작은 링크(행마다 같은 위치) — 링크는 인쇄에서 숨긴다 */
export declare function CellEnd({ children, action, ...rest }: DomProps & {
    children: ReactNode;
    /** 셀 오른쪽 끝의 작은 링크나 버튼 — 행마다 같은 자리, 인쇄에서 숨김 */
    action?: ReactNode;
}): import("react").JSX.Element;
