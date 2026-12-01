"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dropdown } from "@heroui/react";
import { Check } from "lucide-react";
import { useContext, useId, useRef } from "react";
import { flushSync } from "react-dom";
import { RootMenuTriggerStateContext } from "react-aria-components";
import { afterMenusClose } from "../behavior/refocus.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
const isDev = process.env.NODE_ENV !== "production";
export function Menu({ trigger, label, sections, header, onAction, placement = "bottom end", isOpen, defaultOpen, onOpenChange, ...rest }) {
    const copy = useCopy();
    const scope = useScopeAttrs();
    const labelId = useId();
    const headId = useId();
    const badgeId = useId();
    // 빈 묶음은 선만 남는다
    const groups = sections.filter((s) => s.items.length > 0);
    // 선택(체크)은 single 묶음에서만 읽힌다(menuitemradio · aria-checked) — 아니면 그림만 보이고 상태가 안 읽힘(WCAG 1.3.1)
    if (isDev)
        for (const s of groups)
            if (s.selectionMode !== "single" && s.items.some((i) => i.isSelected))
                console.warn(`kriedombu-ui Menu: 묶음 「${s.id}」에 isSelected가 있는데 selectionMode가 single이 아닙니다 — 체크 그림만 보이고 선택 상태가 읽히지 않습니다. selectionMode: "single"을 주십시오.`);
    const anchor = useRef(null);
    const act = (key) => {
        const opener = anchor.current?.querySelector("button, a") ?? null;
        if (onAction)
            afterMenusClose(() => {
                // 메뉴가 닫히며 초점이 아직 돌아오지 않았으면 — 여기서 여는 창이 연 자리를 기억하게
                if (document.activeElement === document.body)
                    opener?.focus();
                onAction(String(key), opener);
            });
    };
    const item = (it) => (_jsxs(Dropdown.Item, { id: it.id, textValue: it.textValue ?? (typeof it.label === "string" ? it.label : it.id), href: it.href, target: it.target, isDisabled: it.isDisabled, className: "kui-menu-item", "data-tone": it.tone, children: [it.icon && (_jsx("span", { className: "kui-menu-icon", "aria-hidden": "true", children: it.icon })), _jsx("span", { className: "kui-menu-label", children: it.label }), it.isSelected && (_jsx(Check, { className: "kui-menu-check", size: 16, "aria-hidden": "true" }))] }, it.id));
    return (_jsx("span", { ref: anchor, className: "kui-tip-anchor", children: _jsxs(Dropdown, { isOpen: isOpen, defaultOpen: defaultOpen, onOpenChange: onOpenChange, children: [trigger, _jsxs(Dropdown.Popover, { ...scope, placement: placement, className: "kui-popover kui-menu-popover", children: [_jsx("span", { id: labelId, hidden: true, children: label }), header && (_jsxs("div", { className: "kui-menu-header", children: [_jsx("span", { className: "kui-menu-header-label", id: headId, children: header.label }), header.badge && _jsx("span", { id: badgeId, children: header.badge })] })), _jsx(TabOut, { anchor: anchor, children: _jsx(Dropdown.Menu, { ...domProps(rest), "data-slot": "menu", "aria-labelledby": header
                                    ? [labelId, headId, header.badge && badgeId]
                                        .filter(Boolean)
                                        .join(" ")
                                    : labelId, className: "kui-menu", onAction: act, renderEmptyState: () => (_jsx("div", { className: "kui-menu-empty", children: copy.menu.empty })), children: groups.map((s) => groups.length === 1 &&
                                    !s.label &&
                                    s.selectionMode !== "single" ? (s.items.map(item)) : (_jsx(Dropdown.Section, { "aria-label": s.label ?? label, className: "kui-menu-section", ...(s.selectionMode === "single" && {
                                        selectionMode: "single",
                                        disallowEmptySelection: true,
                                        selectedKeys: s.items
                                            .filter((i) => i.isSelected)
                                            .map((i) => i.id),
                                    }), children: s.items.map(item) }, s.id))) }) })] })] }) }));
}
/** Tab은 메뉴를 닫고 연 단추 다음으로 — react-aria는 판 안에 초점을 가둔다(명세 62 키보드 · APG) */
function TabOut({ anchor, children, }) {
    const state = useContext(RootMenuTriggerStateContext);
    return (_jsx("div", { className: "kui-menu-wrap", onKeyDownCapture: (e) => {
            if (e.key !== "Tab" || !state)
                return;
            e.stopPropagation();
            flushSync(() => state.close());
            // 연 단추에서 브라우저의 Tab이 이어진다
            anchor.current?.querySelector("button, a")?.focus();
        }, children: children }));
}
