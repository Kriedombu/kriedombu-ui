import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type MenuSection } from "../overlay/Menu.tsx";
/** 「더보기」 안 한 행동 — 틀이 보조 행동 자료에서 만든다 */
export type MoreItem = {
    kind: "link";
    label: string;
    href: string;
    icon?: ReactNode;
    danger?: boolean;
} | {
    kind: "press";
    label: string;
    icon?: ReactNode;
    danger?: boolean;
    isDisabled?: boolean;
    isPending?: boolean;
    onPress: (opener: HTMLElement | null) => void;
} | {
    kind: "print";
    label?: string;
    icon?: ReactNode;
} | {
    kind: "menu";
    label: string;
    sections: readonly MenuSection[];
    isDisabled?: boolean;
    isPending?: boolean;
    onAction: (id: string, opener: HTMLElement | null) => void;
};
export declare function PageMore({ items }: {
    items: readonly MoreItem[];
}): import("react").JSX.Element;
export declare function PagePrint({ label, icon, ...rest }: DomProps & {
    label?: string;
    icon: boolean;
}): import("react").JSX.Element;
