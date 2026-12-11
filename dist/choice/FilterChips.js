"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 적용된 필터(명세 37) — 원본 대런 웹 active-filters.tsx(링크) · 어드민 filter-chips.tsx(상태)
import { Label, Tag, TagGroup } from "@heroui/react";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { buttonAttrs } from "../button/attrs.js";
import { Button } from "../button/Button.js";
import { StableLabel } from "../button/StableLabel.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { useCut } from "./use-cut.js";
import { useRenderState } from "../core/render-state.js";
// × 그림 둘레(lucide X 24 상자의 선 6-18 + 선 반폭 1)로 자른 상자 — 7로 그리면 선 굵기 1 그대로, 칸 = 그림(W2 판정 1)
const X_BOX = "5 5 14 14";
/** 줄에서 위로 올라가며 검색 구역의 입력을 본다 — 그 구역(section) 안에서만. 다른 목록 · 머리글의 검색으로 가지 않는다 */
function nearSearch(box) {
    for (let el = box.parentElement; el && el !== document.body; el = el.parentElement) {
        const input = el.querySelector('[role="search"] input:not([type="hidden"]), search input:not([type="hidden"])');
        if (input)
            return input;
        if (el.matches('section, [role="region"], main, #main'))
            return null;
    }
    return null;
}
export function FilterChips({ items, getRemoveHref, clearHref, undoHref, replace = true, onRemove, onClear, onUndo, total, allTotal, unit, isLoading = false, clearLabel, searchRef, ...rest }) {
    const copy = useCopy().filterChips;
    const box = useRef(null);
    const result = useRef(null);
    const has = items.length > 0;
    const isLink = Boolean(getRemoveHref);
    const clearText = clearLabel ?? copy.clear;
    // 초기화 — 「실행 취소」는 다음 조건을 걸거나 화면을 떠날 때까지(05 10-28)
    const [cleared, setCleared] = useRenderState(null);
    const [hadItems, setHadItems] = useState(has);
    if (hadItems !== has) {
        setHadItems(has);
        if (has)
            setCleared(null);
    }
    const undoTo = cleared?.href ?? undoHref;
    const canUndo = !has && (isLink ? Boolean(undoTo) : Boolean(cleared && onUndo));
    // 불러오는 동안은 앞 수를 지킨다(05 10-30)
    const [kept, setKept] = useState({ total, allTotal });
    if (!isLoading && (kept.total !== total || kept.allTotal !== allTotal))
        setKept({ total, allTotal });
    const count = isLoading ? kept.total : total;
    const all = isLoading ? kept.allTotal : allTotal;
    // 푼 뒤의 초점 — 상태 꼴은 그 자리의 칩, 링크 꼴은 첫 링크, 다 풀었으면 검색 칸 → 결과 수
    const pending = useRef(null);
    const asked = useRef(new Set());
    useEffect(() => {
        asked.current.clear();
        const at = pending.current;
        if (at === null)
            return;
        pending.current = null;
        let raf = requestAnimationFrame(() => {
            raf = requestAnimationFrame(() => {
                const root = box.current;
                const now = document.activeElement;
                // 그 사이 사람이 다른 곳으로 갔으면 두고 본다
                if (!root || (now && now !== document.body && !root.contains(now)))
                    return;
                const chips = root.querySelectorAll(isLink ? "li a" : '[role="row"]');
                const next = chips[isLink ? 0 : Math.min(at, chips.length - 1)];
                const to = next ??
                    searchRef?.current ??
                    nearSearch(root) ??
                    result.current ??
                    root;
                to.focus({ preventScroll: true });
            });
        });
        return () => cancelAnimationFrame(raf);
    }, [items, isLink, searchRef]);
    const remove = (keys) => {
        // 앱이 조건을 빼기 전의 두 번째 누름은 버린다
        const fresh = keys.filter((k) => !asked.current.has(k));
        if (!fresh.length)
            return;
        fresh.forEach((k) => asked.current.add(k));
        pending.current = items.findIndex((i) => i.key === fresh[0]);
        onRemove?.(fresh);
    };
    const clearLook = {
        variant: "text",
        tone: canUndo ? undefined : "danger",
    };
    const clearLabels = [clearText, copy.undo];
    const shownClear = canUndo ? copy.undo : clearText;
    return (_jsxs("div", { ...domProps(rest, "filter-chips"), ref: box, "data-height": "chip", className: "kui-chips", tabIndex: -1, children: [has &&
                (isLink ? (_jsxs("div", { className: "kui-chips-group", children: [_jsx("span", { className: "kui-chips-label", "aria-hidden": "true", children: copy.applied }), _jsx("ul", { className: "kui-chip-row", "aria-label": copy.applied, children: items.map((c, i) => (_jsx("li", { children: _jsx(LinkChip, { item: c, href: getRemoveHref(c.key), replace: replace, onPress: () => {
                                        pending.current = i;
                                    } }) }, c.key))) })] })) : (_jsxs(TagGroup, { className: "kui-chips-group", onRemove: (keys) => remove([...keys].map(String)), children: [_jsx(Label, { className: "kui-chips-label", children: copy.applied }), _jsx(TagGroup.List, { className: "kui-chip-row", items: items, children: (c) => _jsx(StateChip, { item: c }, c.key) })] }))), (has || canUndo) &&
                (isLink
                    ? (has ? clearHref : undoTo) && (_jsx(AppLink, { href: (has ? clearHref : undoTo), scroll: false, replace: replace, className: "button kui-button", "data-chips-clear": "", ...buttonAttrs(clearLook), onClick: () => setCleared(has
                            ? {
                                href: undoHref ??
                                    window.location.pathname + window.location.search,
                            }
                            : null), children: _jsx(StableLabel, { labels: clearLabels, children: shownClear }) }, "clear"))
                    : (onClear || canUndo) && (_jsx(Button, { ...clearLook, "data-chips-clear": "", labels: clearLabels, onPress: () => {
                            if (canUndo)
                                onUndo?.();
                            else {
                                setCleared({});
                                onClear?.();
                            }
                        }, children: shownClear }, "clear"))), count !== undefined && (_jsxs("p", { ref: result, className: "kui-chips-result", tabIndex: -1, children: [_jsxs("span", { role: "status", "aria-busy": isLoading || undefined, children: [has || all === undefined ? copy.result : copy.all, _jsx(SrGap, {}), " ", _jsx("b", { children: (has || all === undefined ? count : all).toLocaleString("ko-KR") }), unit ?? copy.unit] }), has && all !== undefined && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), " ", "/ ", copy.all, _jsx(SrGap, {}), " ", all.toLocaleString("ko-KR"), unit ?? copy.unit] }))] }))] }));
}
function StateChip({ item }) {
    const copy = useCopy().filterChips;
    const id = useId();
    const [textRef, isCut] = useCut(item.label);
    return (_jsxs(Tag, { id: item.key, textValue: item.label, className: "kui-chip", "data-on": "", 
        // 칩(줄)이 초점을 받으므로 풍선은 칩을 감싼다
        render: (p) => (_jsx(Tooltip, { content: item.label, describes: false, isDisabled: !isCut, children: _jsx("div", { ...p }) })), children: [_jsx("span", { ref: textRef, className: "kui-chip-text", children: item.label }), _jsx("span", { id: id, hidden: true, children: copy.removeOne(item.label) }), _jsx(Tag.RemoveButton, { className: "kui-chip-x", "aria-label": copy.removeOne(item.label), "aria-labelledby": id, excludeFromTabOrder: true, children: _jsx(X, { size: 7, viewBox: X_BOX, "aria-hidden": "true" }) })] }));
}
function LinkChip({ item, href, replace, onPress, }) {
    const copy = useCopy().filterChips;
    const [textRef, isCut] = useCut(item.label);
    return (_jsx(Tooltip, { content: item.label, describes: false, isDisabled: !isCut, children: _jsxs(AppLink, { href: href, scroll: false, replace: replace, className: "kui-chip", "data-on": "", "aria-label": copy.removeOne(item.label), onClick: onPress, children: [_jsx("span", { ref: textRef, className: "kui-chip-text", children: item.label }), _jsx("span", { className: "kui-chip-x", "aria-hidden": "true", children: _jsx(X, { size: 7, viewBox: X_BOX }) })] }) }));
}
