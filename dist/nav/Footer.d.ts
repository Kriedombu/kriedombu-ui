import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type FooterLink = {
    href: string;
    label: string;
};
export type FooterProps = DomProps & {
    /** 왼쪽 패널(상호 · 사업자 정보) */
    children: ReactNode;
    /** 아래 메뉴 */
    links?: readonly FooterLink[];
    /** 링크 메뉴의 이름 — 기본 footer.label(「하단 메뉴」) */
    label?: string;
};
export declare function Footer({ children, links, label, ...rest }: FooterProps): import("react").JSX.Element;
