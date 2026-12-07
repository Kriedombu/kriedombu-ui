"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { Menu } from "../overlay/Menu.js";
export function UserMenu({ items, placement, trigger, }) {
    const copy = useCopy();
    const flat = items.flatMap((g, i) => g.map((it, j) => ({ id: `${i}-${j}`, it })));
    return (_jsx(Menu, { label: copy.userMenu, placement: placement, sections: items.map((g, i) => ({
            id: `g${i}`,
            items: g.map((it, j) => ({
                id: `${i}-${j}`,
                label: it.label,
                href: it.href,
            })),
        })), onAction: (id, opener) => {
            const hit = flat.find((f) => f.id === id)?.it;
            if (hit?.onPress)
                hit.onPress(opener);
        }, trigger: trigger }));
}
