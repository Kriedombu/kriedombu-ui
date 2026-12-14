import type { ReactNode } from "react";
import type { Key } from "react-aria-components";
import { type DomProps } from "../core/dom-props.ts";
export type TabItem = {
    id: Key;
    label: ReactNode;
    isDisabled?: boolean;
    content: ReactNode;
};
export type TabsProps = DomProps & {
    /** 탭 목록의 이름 */
    label: string;
    items: readonly TabItem[];
    /** box 회색 상자(기본 — 3A) · underline 밑줄 */
    variant?: "box" | "underline";
    selectedKey?: Key | null;
    defaultSelectedKey?: Key;
    onSelectionChange?: (key: Key) => void;
};
export declare function Tabs({ label, items, variant, selectedKey, defaultSelectedKey, onSelectionChange, ...rest }: TabsProps): import("react").JSX.Element | null;
