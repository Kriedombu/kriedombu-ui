"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 40 RowMenu — 줄 메뉴(⋯). 62 Menu를 감싼다 — 항목은 메뉴가 다 닫힌 뒤 onAction(id, 연 단추)으로(afterMenusClose · 대런 kit/confirm.tsx:135-143)
// 원본: 대런 어드민 kit/data-table.tsx:346-402 · 견본 되살림-D.jsx:31-33 · 95 · 148 · 부품.css:400-403
import { Ellipsis } from "lucide-react";
import { useReady } from "../behavior/use-ready.js";
import { IconButton } from "../button/IconButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Menu } from "../overlay/Menu.js";
export function RowMenu({ label, items, onAction, isDisabled, isOpen, defaultOpen, onOpenChange, ...rest }) {
    const copy = useCopy();
    // 붙기 전에는 누를 수 없다(05 30-7)
    const ready = useReady();
    const name = copy.rowMenu.label(label);
    return (_jsx("span", { ...domProps(rest), "data-slot": "row-menu", className: "kui-row-menu", children: _jsx(Menu, { label: name, placement: "bottom end", isOpen: isOpen, defaultOpen: defaultOpen, onOpenChange: onOpenChange, trigger: _jsx(IconButton, { "data-slot": "row-menu-trigger", label: name, icon: _jsx(Ellipsis, { size: 16 }), variant: "ghost", size: "xs", tooltip: false, isDisabled: isDisabled || !ready }), sections: [
                {
                    id: "row",
                    items: items.map((it) => ({
                        id: it.id,
                        label: it.label,
                        href: it.href,
                        isDisabled: it.isDisabled,
                        tone: it.isDanger ? "danger" : undefined,
                    })),
                },
            ], onAction: onAction }) }));
}
