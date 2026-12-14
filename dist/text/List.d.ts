import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
type ListBase = DomProps & {
    /** 항목 — items 또는 children 가운데 하나 */
    items?: readonly ReactNode[];
    children?: ReactNode;
};
export type BulletListProps = ListBase & {
    /** none은 변경 내용 목록처럼 앞 표시 없이 */
    mark?: "check" | "none";
};
export declare function BulletList({ items, children, mark, ...rest }: BulletListProps): import("react").JSX.Element;
export type NumberListProps = ListBase;
export declare function NumberList({ items, children, ...rest }: NumberListProps): import("react").JSX.Element;
export {};
