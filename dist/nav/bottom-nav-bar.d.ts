import { type ReactElement } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type BottomNavBarItem = {
    href: string;
    label: string;
    /** 그린 아이콘(24 · aria-hidden) */
    icon: ReactElement;
    count?: number;
};
export declare function BottomNavBar({ label, items, current, ...rest }: DomProps & {
    label: string;
    items: readonly BottomNavBarItem[];
    current?: string | null;
}): import("react").JSX.Element;
