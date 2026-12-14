import { type MouseEvent, type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TextLinkProps = DomProps & {
    href: string;
    children: ReactNode;
    /** text 글 링크 · cell 표의 이름 셀 · sub 셀 오른쪽 끝의 작은 링크 */
    variant?: "text" | "cell" | "sub";
    /** inherit는 오류 요약 항목 · 인용 출처 · 긴 글 밖의 둘레 글색 */
    tone?: "link" | "inherit";
    /** 새 탭 — 아이콘과 숨은 글을 붙인다 */
    isExternal?: boolean;
    /** 글 안이 아니라 혼자 선 링크 — 눌리는 높이 24 */
    isStandalone?: boolean;
    /** 이동 뒤 스크롤 위치(Next의 scroll) */
    scroll?: boolean;
    replace?: boolean;
    onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};
export declare function TextLink({ href, children, variant, tone, isExternal, isStandalone, scroll, replace, onClick, ...rest }: TextLinkProps): import("react").JSX.Element;
