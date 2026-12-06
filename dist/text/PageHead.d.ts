import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type PageHeadProps = DomProps & {
    title: string;
    /** 제목 요소(크기는 그대로) */
    level?: TitleLevel;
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
export declare function PageHead({ title, level, overline, badge, originalName, description, meta, parentLink, back, actions, ...rest }: PageHeadProps): import("react").JSX.Element;
export type SectionHeadProps = DomProps & {
    title: string;
    /** 기본 h2 */
    level?: TitleLevel;
    description?: ReactNode;
    /** 링크나 작은 단추 */
    action?: ReactNode;
};
export declare function SectionHead({ title, level, description, action, ...rest }: SectionHeadProps): import("react").JSX.Element;
