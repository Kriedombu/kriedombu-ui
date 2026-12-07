import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** 제목 크기 — page(밀도의 --kui-t) · display(표시 단계 — 결정 161 G5: kui 칸 1024 아래 28/36 · 위 35/40 · 밀도와 상관없음) */
export type PageHeadSize = "page" | "display";
export type PageHeadProps = DomProps & {
    title: string;
    /** 제목 요소(크기는 size가 정함) */
    level?: TitleLevel;
    /** 제목 크기 — 기본 page(--kui-t). display는 큰 절 제목 · 목록 가운데 제목(Radix 7 → 8 · 굵기 700) — 표시 단계는 이 값 · 히어로 자리 · 배너 표지 글로만 쓴다 */
    size?: PageHeadSize;
    /** 제목 위 작은 글 */
    overline?: ReactNode;
    /** 제목 옆 — 둘 이상이면 앱이 이름표를 붙인다 */
    badge?: ReactNode;
    /** 다른 언어 이름 */
    originalName?: {
        text: string;
        lang: string;
    };
    /** 설명 한 줄 */
    description?: ReactNode;
    /** 번호와 날짜(숫자 폭 고정) */
    meta?: ReactNode;
    /** 상위 화면 링크 — 제목 위 자기 줄(9 BackButton 글 링크 꼴). label은 상위 화면 이름 */
    parentLink?: {
        href: string;
        label: string;
    };
    /** @deprecated parentLink로 — 같은 자리에 그린다. v0.5에서 걷는다 */
    back?: {
        href: string;
        label?: string;
    };
    /** 오른쪽 단추 */
    actions?: ReactNode;
};
export declare function PageHead({ title, level, size, overline, badge, originalName, description, meta, parentLink, back, actions, ...rest }: PageHeadProps): import("react").JSX.Element;
export type SectionHeadProps = DomProps & {
    title: string;
    /** 기본 h2 */
    level?: TitleLevel;
    description?: ReactNode;
    /** 링크나 작은 단추 */
    action?: ReactNode;
};
export declare function SectionHead({ title, level, description, action, ...rest }: SectionHeadProps): import("react").JSX.Element;
