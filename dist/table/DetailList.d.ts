import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type DetailItem = {
    /** 이름 — 이름 · 값 목록의 dt(값은 value) */
    label: ReactNode;
    /** null · undefined · 빈 글이면 「—」 */
    value?: ReactNode;
    key?: string;
    /** 값 아래 설명 */
    note?: ReactNode;
    /** 값 오른쪽 끝의 글 링크(75)나 작은 버튼 */
    action?: ReactNode;
    /** 화면에서만(배송 메모) */
    isPrintHidden?: boolean;
};
export type DetailListProps = DomProps & {
    items?: readonly DetailItem[];
    children?: ReactNode;
    variant?: "auto" | "boxed" | "lined" | "bare" | "columns";
    /** 이름 열 고정(나란히 선 두 목록) */
    nameWidth?: string;
    /** stack = 부모 640 아래 한 열 */
    narrow?: "two" | "stack";
    /** columns variant의 열 수(2-4 — 넷이면 부모 900부터 네 열, 640-899는 두 열) */
    columns?: 2 | 3 | 4;
    /** 항목이 없을 때(05 30-14) — 기본 67 line */
    empty?: ReactNode;
};
export declare function DetailRow({ label, value, note, action, isPrintHidden, ...rest }: Omit<DetailItem, "key"> & DomProps): import("react").JSX.Element;
export declare function DetailList({ items, children, variant, nameWidth, narrow, columns, empty, ...rest }: DetailListProps): import("react").JSX.Element;
