import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ListProps = DomProps & {
    /** 목록 이름 — 보이는 제목이 있으면 aria-labelledby를 대신 준다 */
    label?: string;
    /** plain = 위 선 + 줄 아래 선 · card = 테두리 + 모서리 + 줄 사이 선 · flush = 판 안 */
    variant?: "plain" | "card" | "flush";
    /** 차례가 뜻이 있으면 ol */
    isOrdered?: boolean;
    /** 줄이 없을 때(05 30-14) — 기본 67 line */
    empty?: ReactNode;
    children?: ReactNode;
};
export declare function List({ label, variant, isOrdered, empty, children, ...rest }: ListProps): import("react").JSX.Element;
export type ListRowProps = DomProps & {
    /** 있으면 줄 전체가 링크 */
    href?: string;
    /** 이름만 링크(공지) — 올리면 밑줄 */
    titleHref?: string;
    title: ReactNode;
    description?: ReactNode;
    /** 오른쪽 값 — 부모 560 아래에서 다음 줄 */
    meta?: ReactNode;
    /** 오른쪽 값이 열쇠 금액이면 600 */
    isMetaStrong?: boolean;
    note?: ReactNode;
    noteTone?: "warning" | "danger";
    isUnread?: boolean;
    /** 이름 앞(「중요」) */
    badge?: ReactNode;
};
export declare function ListRow({ href, titleHref, title, description, meta, isMetaStrong, note, noteTone, isUnread, badge, ...rest }: ListRowProps): import("react").JSX.Element;
