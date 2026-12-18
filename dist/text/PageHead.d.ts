import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** 제목 크기 — page(밀도의 --kui-t) · display(디스플레이 스케일: kui 컨테이너 1024 아래 28/36 · 위 35/40 · 밀도와 상관없음) */
export type PageHeadSize = "page" | "display";
export type PageHeadProps = DomProps & {
    title: string;
    /** 제목 요소(크기는 size가 정함) */
    level?: TitleLevel;
    /** 제목 크기 — 기본 page(--kui-t). display는 큰 섹션 제목 · 목록 가운데 제목(Radix 7 → 8 · 굵기 700) — 디스플레이 스케일은 이 값 · 히어로 영역 · 배너 eyebrow로만 쓴다 */
    size?: PageHeadSize;
    /** 제목 위 작은 글 */
    overline?: ReactNode;
    /** 제목 옆 — 둘 이상이면 앱이 라벨을 붙인다 */
    badge?: ReactNode;
    /** 다른 언어 이름 */
    originalName?: {
        text: string;
        lang: string;
    };
    /** 설명 한 줄 */
    description?: ReactNode;
    /** 번호와 날짜(숫자 너비 고정) */
    meta?: ReactNode;
    /** 상위 화면 링크 — 제목 위 자기 줄(9 BackButton 글 링크 스타일). label은 상위 화면 이름 */
    parentLink?: {
        href: string;
        label: string;
    };
    /** @deprecated parentLink로 — 같은 위치에 그린다. v0.5에서 제거한다 */
    back?: {
        href: string;
        label?: string;
    };
    /** 오른쪽 버튼 */
    actions?: ReactNode;
};
export declare function PageHead({ title, level, size, overline, badge, originalName, description, meta, parentLink, back, actions, ...rest }: PageHeadProps): import("react").JSX.Element;
export type SectionHeadProps = DomProps & {
    /** 섹션 제목 — 제목 요소(level, 기본 h2) */
    title: string;
    /** 기본 h2 */
    level?: TitleLevel;
    /** 제목 아래 보조 글(문단) */
    description?: ReactNode;
    /** 링크나 작은 버튼 */
    action?: ReactNode;
};
export declare function SectionHead({ title, level, description, action, ...rest }: SectionHeadProps): import("react").JSX.Element;
