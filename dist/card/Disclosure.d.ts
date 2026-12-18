import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { HeadingLevel } from "./Panel.tsx";
type Keys = Iterable<string>;
export type DisclosureGroupProps = DomProps & {
    /** line = 상세 아래 내용 · card = 질문마다 흰 패널 · divided = 구분선만(그룹 사이 선 · 헤더 600). 펼침 모션은 모든 variant 같음(150ms) */
    variant?: "line" | "card" | "divided";
    /** 펼친 것 — 조절할 때(card · divided는 details의 open) */
    expandedKeys?: Keys;
    defaultExpandedKeys?: Keys;
    onExpandedChange?: (keys: Set<string>) => void;
    /** line만 — card · divided는 늘 여럿을 함께 펼칠 수 있다 */
    allowsMultipleExpanded?: boolean;
    /** 헤더의 제목 단계(line) */
    headingLevel?: HeadingLevel;
    "aria-label"?: string;
    children: ReactNode;
};
export declare function DisclosureGroup({ variant, expandedKeys, defaultExpandedKeys, onExpandedChange, allowsMultipleExpanded, headingLevel, children, ...rest }: DisclosureGroupProps): import("react").JSX.Element;
export type DisclosureItemProps = DomProps & {
    id: string;
    title: ReactNode;
    /** 제목 위 작은 글(분류) */
    meta?: ReactNode;
    isDisabled?: boolean;
    children: ReactNode;
};
export declare function DisclosureItem({ id, title, meta, isDisabled, children, ...rest }: DisclosureItemProps): import("react").JSX.Element;
export type DisclosureProps = DomProps & {
    /** 헤더 첫 줄 — 제목(headingLevel) 안 펼치기 버튼의 글이자 이름 */
    title: ReactNode;
    /** 둘째 줄(값이 보임) */
    subtitle?: ReactNode;
    headingLevel?: HeadingLevel;
    isExpanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    isDisabled?: boolean;
    /** 부모 너비가 이 값보다 좁을 때만 접는다(05 40-7) — 넓으면 버튼 없이 늘 펼침. 서버는 펼쳐 그린다 */
    collapseBelow?: 768 | 1024;
    children: ReactNode;
};
/** 두 줄 헤더 하나 */
export declare function Disclosure({ title, subtitle, headingLevel, isExpanded, defaultExpanded, onExpandedChange, isDisabled, collapseBelow, children, ...rest }: DisclosureProps): import("react").JSX.Element;
export type LatestFoldItem = {
    title: string;
    href: string;
    /** 게시일 글 — 앱 */
    date: ReactNode;
    /** 「중요」 같은 표시 */
    mark?: ReactNode;
};
export type LatestFoldProps = DomProps & {
    /** 「공지」 */
    title: string;
    headingLevel?: HeadingLevel;
    /** 게시일이 가장 늦은 것(앱이 골라 전달) */
    latest: {
        title: string;
        href: string;
    };
    /** 펼치면 보이는 목록 — latest와 같은 href는 빠지고, 남는 것이 없으면 펼치기 버튼이 없다 */
    items: readonly LatestFoldItem[];
    /** 「공지 모두 보기」 */
    more?: {
        label: string;
        href: string;
    };
};
/** 접되 최신 공지 하나를 보이는 접기 */
export declare function LatestFold({ title, headingLevel, latest, items, more, ...rest }: LatestFoldProps): import("react").JSX.Element;
export {};
