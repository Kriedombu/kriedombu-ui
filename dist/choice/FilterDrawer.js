"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 36 필터 서랍(FilterDrawer) — 단추(걸린 수 70) + 서랍 58(오른쪽 기본 · 왼쪽) 또는 아래 시트 59. 안의 조건은 바꾸는 즉시 적용(앱)
// 아래 단추 둘: 「초기화」(테두리) · 닫고 결과로(주 단추 — 「24개 보기」는 앱의 글)(05 10-22 · 26 · 29). onReset이 없으면 주 단추 하나
// 초기화하면 그 자리에 「실행 취소」가 다음 조건을 걸거나 화면을 떠날 때까지 남는다(05 10-28 — 초를 세지 않음)
// 원본: 대런 웹 kit/filter-drawer.tsx:19-116 · 견본 견본.jsx:42 · 130(Dr) · 부품.css:392-396
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { useReady } from "../behavior/use-ready.js";
import { buttonAttrs } from "../button/attrs.js";
import { Button } from "../button/Button.js";
import { StableLabel } from "../button/StableLabel.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { BottomSheet } from "../overlay/BottomSheet.js";
import { Drawer } from "../overlay/Drawer.js";
import { CountBadge } from "../status/CountBadge.js";
import { useRenderState } from "../core/render-state.js";
export function FilterDrawer({ label, count = 0, placement = "right", resultLabel, isLoading = false, onReset, resetHref, onUndo, undoHref, replace = true, isOpen, defaultOpen, onOpenChange, isDisabled = false, children, ...rest }) {
    const copy = useCopy().filterDrawer;
    const ready = useReady();
    const name = label ?? copy.label;
    const n = Math.max(0, Math.floor(count) || 0);
    const isLink = Boolean(resetHref);
    // 초기화 — 다음 조건을 걸면(수가 다시 생기면) 「실행 취소」를 걷는다
    const [cleared, setCleared] = useRenderState(null);
    const [had, setHad] = useState(n > 0);
    if (had !== n > 0) {
        setHad(n > 0);
        if (n > 0)
            setCleared(null);
    }
    const undoTo = cleared?.href ?? undoHref;
    const canUndo = n === 0 && Boolean(cleared) && (isLink ? Boolean(undoTo) : Boolean(onUndo));
    // 불러오는 동안은 앞 글을 지킨다
    const result = resultLabel ?? copy.result;
    const [kept, setKept] = useState(result);
    if (!isLoading && kept !== result)
        setKept(result);
    const shownResult = isLoading ? kept : result;
    const resetLabels = [copy.reset, copy.undo];
    const resetText = canUndo ? copy.undo : copy.reset;
    const hasReset = Boolean(onReset || resetHref);
    const reset = hasReset &&
        (isLink ? (_jsx(AppLink, { href: (canUndo ? undoTo : resetHref), scroll: false, replace: replace, className: "button kui-button", "data-filter-reset": "", ...buttonAttrs({ variant: "outline" }), onClick: () => setCleared(canUndo || n === 0
                ? null
                : {
                    href: undoHref ??
                        window.location.pathname + window.location.search,
                }), children: _jsx(StableLabel, { labels: resetLabels, children: resetText }) }, "reset")) : (_jsx(Button, { variant: "outline", "data-filter-reset": "", labels: resetLabels, onPress: () => {
                if (canUndo) {
                    setCleared(null);
                    onUndo?.();
                    return;
                }
                if (n > 0)
                    setCleared({});
                onReset?.();
            }, children: resetText }, "reset")));
    const trigger = (_jsx(Button, { ...domProps(rest, "filter-drawer"), variant: "outline", startIcon: _jsx(SlidersHorizontal, {}), endIcon: n > 0 ? _jsx(CountBadge, { count: n }) : undefined, isDisabled: isDisabled || !ready, "aria-label": n > 0 ? copy.named(name, n) : undefined, children: name }));
    const footer = (_jsxs(_Fragment, { children: [reset, _jsx(Button, { slot: "close", "data-filter-result": "", isPending: isLoading, children: shownResult })] }));
    const sheet = {
        trigger,
        title: name,
        closeLabel: copy.close(name),
        footer,
        // 안의 조건 링크는 서랍을 닫지 않는다 — 바꾸는 즉시 적용되고 결과 단추로 닫는다(대런 웹)
        closeOnLink: false,
        isOpen,
        defaultOpen,
        onOpenChange,
        children,
    };
    return placement === "bottom" ? (_jsx(BottomSheet, { ...sheet })) : (_jsx(Drawer, { ...sheet, placement: placement, size: "panel" }));
}
