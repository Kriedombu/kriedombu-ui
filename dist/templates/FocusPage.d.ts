import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeader } from "./types.ts";
/** 가운데 패널 헤더 — 제목 · 설명 글만(패널 안 맨 위 h1). 상태 · 번호 · 상위 링크 · 밴드 · 크기는 받지 않는다 */
/** id · data-* · aria-*는 헤더 루트(focus-head · 숨은 제목이면 그 h1)에 그대로 */
export type FocusPageHeader = DomProps & Pick<PageHeader, "title" | "description" | "isHidden">;
export type FocusPageProps = DomProps & {
    /** 페이지 제목 — 주면 템플릿이 패널(48 Panel)을 그리고 패널 안 맨 위에 h1(--kui-t 700) · 설명(--kui-x 보조 텍스트 색)을 둔다. 보이지 않는 제목은 isHidden.
     *  없으면 children이 한 열 그대로(옛 패턴 — 패널을 앱이 그림). 패널 안 네이티브 h1 · SectionHead level 1은 컴포지션 린트 실패 */
    header?: FocusPageHeader;
    /** 패널 위 앱 노드(로고 행 — 고리 + 이름) — 한 열 사이 16 */
    top?: ReactNode;
    /** 패널 밖 위 얼럿 슬롯(Alert — 로그인 실패). 비면 그리지 않음 */
    notice?: ReactNode;
    /** 패널 아래 앱 노드(가입 링크 · 도움말 · 약관 글) — 패널 밖 · 한 열 사이 16. 서피스가 아니다(패널을 하나 더 두지 않음) */
    bottom?: ReactNode;
    /** header가 있으면 패널 안 내용(폼 — 제목 아래 사이 --kui-k), 없으면 한 열 */
    children: ReactNode;
} & ({
    /** center 가운데 한 열(기본) · split 소개와 반반 */
    layout?: "center";
    aside?: never;
} | {
    layout: "split";
    /** 소개 영역 — 이름(section의 aria-label)과 내용 */
    aside: DomProps & {
        label: string;
        children: ReactNode;
    };
});
/** 가운데 패널 템플릿 — 셸 없는 템플릿(PlainFrame) 안에 둔다 */
export declare function FocusPage({ layout, aside, header, top, notice, bottom, children, ...rest }: FocusPageProps): import("react").JSX.Element;
