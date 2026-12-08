import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeader } from "./types.ts";
/** 가운데 한 장 머리 — 제목 · 설명 글만(판 안 맨 위 h1). 상태 · 번호 · 상위 링크 · 띠 · 크기는 받지 않는다(결정 162 G15) */
export type FocusPageHeader = Pick<PageHeader, "title" | "description" | "isHidden">;
export type FocusPageProps = DomProps & {
    /** 페이지 제목 — 주면 틀이 판(48 Panel)을 그리고 판 안 맨 위에 h1(--kui-t 700) · 설명(--kui-x 흐린 색)을 둔다(결정 162 G15). 보이지 않는 제목은 isHidden.
     *  없으면 children이 한 열 그대로(옛 꼴 — 판을 앱이 그림). 판 안 날 h1 · SectionHead level 1은 조립 린트 빨강 */
    header?: FocusPageHeader;
    /** 판 위 앱 노드(로고 줄 — 고리 + 이름) — 한 열 사이 16 */
    top?: ReactNode;
    /** 판 밖 위 알림 자리(Alert — 로그인 실패 · 결정 148). 비면 그리지 않음 */
    notice?: ReactNode;
    /** header가 있으면 판 안 내용(폼 — 제목 아래 사이 --kui-k), 없으면 한 열 */
    children: ReactNode;
} & ({
    /** center 가운데 한 열(기본) · split 소개와 반반 */
    layout?: "center";
    aside?: never;
} | {
    layout: "split";
    /** 소개 칸 — 이름(section의 aria-label)과 내용 */
    aside: DomProps & {
        label: string;
        children: ReactNode;
    };
});
/** 가운데 한 장 틀 — 셸 없는 틀(PlainFrame) 안에 둔다 */
export declare function FocusPage({ layout, aside, header, top, notice, children, ...rest }: FocusPageProps): import("react").JSX.Element;
