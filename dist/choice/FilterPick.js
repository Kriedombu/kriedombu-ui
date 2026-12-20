"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 36 필터 버튼(FilterPick) — 점선 버튼 → 패널(HeroUI Popover) → 목록 하나 선택. 고르면 바로 닫히고, 값이 있으면 버튼 안 작은 칸
// 원본: 대런 어드민 kit/toolbar.tsx:203-285(FilterPick) · 데모 복원-D.jsx:65-71 · 컴포넌트.css:392-395
// 너비는 글 길이 + 고른 값만(2D — 값이 없으면 「전체」도 없음). 하이드레이션 전에는 누를 수 없다(05 30-7 예외 — 필터 고르기는 자바스크립트가 있어야 됨)
import { ListBox, Popover as HeroPopover } from "@heroui/react";
import { CirclePlus } from "lucide-react";
import { useState } from "react";
import { Button as AriaButton } from "react-aria-components";
import { useReady } from "../behavior/use-ready.js";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { useScopeAttrs } from "../core/scope.js";
import { PopoverDialogScope } from "../overlay/popover-dialog-scope.js";
import { EmptyLine, OptionLine } from "./select-base.js";
import { useControlled } from "./use-controlled.js";
export function FilterPick({ label, options, value, defaultValue = null, onChange, clearable = true, clearLabel, isDisabled = false, ...rest }) {
    const copy = useCopy().filter;
    const scope = useScopeAttrs();
    const ready = useReady();
    const [isOpen, setOpen] = useState(false);
    const [picked, setPicked] = useControlled(value, defaultValue, onChange);
    const current = options.find((o) => o.value === picked);
    const pick = (v) => {
        setOpen(false);
        setPicked(v);
    };
    return (_jsxs(HeroPopover, { isOpen: isOpen, onOpenChange: setOpen, children: [_jsx(Button, { ...domProps(rest, "filter-pick"), "data-picked": current ? "" : undefined, variant: "outline", startIcon: _jsx(CirclePlus, {}), isDisabled: isDisabled || !ready, children: _jsxs("span", { className: "kui-filter-pick-in", children: [_jsx("span", { className: "kui-filter-pick-name", children: label }), current && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-filter-pick-bar", "aria-hidden": "true" }), _jsx(SrGap, {}), _jsx("span", { className: "kui-filter-pick-value", children: current.label })] }))] }) }), _jsx(PopoverDialogScope, { children: _jsx(HeroPopover.Content, { ...scope, "data-slot": "filter-pick-panel", placement: "bottom start", className: "kui-list-panel kui-filter-pick-panel", children: _jsxs(HeroPopover.Dialog, { "aria-label": copy.pick(label), className: "kui-filter-pick-dialog", children: [_jsx(ListBox, { "aria-label": label, className: "kui-list", selectionMode: "single", 
                                // react-aria 기본은 Esc가 고른 것을 지운다 — 패널만 닫히게(toolbar.tsx:251)
                                escapeKeyBehavior: "none", 
                                // 열면 고른 항목(없으면 첫 항목)에 포커스 — 방향키 · Enter가 바로 목록에 닿게
                                autoFocus: true, selectedKeys: current ? [current.value] : [], onSelectionChange: (keys) => {
                                    if (keys === "all")
                                        return;
                                    const k = [...keys][0];
                                    // 고른 것을 다시 누르면 react-aria가 선택을 푼다 — 해제할 수 있으면 해제, 아니면 그대로 닫음
                                    pick(k == null ? (clearable ? null : picked) : String(k));
                                }, renderEmptyState: EmptyLine, children: options.map((o) => (_jsx(OptionLine, { value: o.value, text: o.label, isDisabled: o.isDisabled, children: o.label }, o.value))) }), clearable && current && (
                            // react-aria Button — 누르면 포커스를 받아 창이 닫힐 때 포커스가 필터 버튼으로 돌아온다(check:overlay-buttons)
                            _jsx(AriaButton, { className: "kui-filter-pick-off", onPress: () => pick(null), children: clearLabel ?? copy.clearOne(label) }))] }) }) })] }));
}
