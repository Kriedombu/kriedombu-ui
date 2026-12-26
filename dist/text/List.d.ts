import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
type ListBase = DomProps & {
    /** 항목 — items 또는 children 가운데 하나 */
    items?: readonly ReactNode[];
    children?: ReactNode;
};
export type BulletListProps = ListBase & {
    /** check 체크(기본) · disc 점(6 원 · 글 색 — 본 것 체크 · 안 본 것 점처럼 둘을 가를 때) · none 변경 내용 목록처럼 앞 표시 없이. 앞 표시는 장식이라 읽지 않는다 — 뜻이 있으면 항목 글로 */
    mark?: "check" | "disc" | "none";
};
export declare function BulletList({ items, children, mark, ...rest }: BulletListProps): import("react").JSX.Element;
export type NumberListProps = ListBase;
export declare function NumberList({ items, children, ...rest }: NumberListProps): import("react").JSX.Element;
export {};
