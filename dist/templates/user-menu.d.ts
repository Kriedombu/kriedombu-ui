import type { ReactNode } from "react";
import { type MenuProps } from "../overlay/Menu.tsx";
import type { UserMenuGroup } from "./types.ts";
export declare function UserMenu({ items, placement, trigger, }: {
    items: readonly UserMenuGroup[];
    placement: NonNullable<MenuProps["placement"]>;
    /** 여는 버튼(kui Button 하나 — 툴팁으로 감쌀 수 있음) */
    trigger: ReactNode;
}): import("react").JSX.Element;
