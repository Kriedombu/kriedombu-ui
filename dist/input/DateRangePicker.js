"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 18-2 범위 한 칸(DateRangePicker) — 필터 바 · 툴바에서 기간 하나를 버튼 한 칸으로. 버튼 → 창[미리 정한 범위 · 시작 · 종료 입력 · 범위 달력] + 취소 · 적용
// 근거: Polaris 날짜 범위 패턴(버튼 하나 → 목록 · 입력 · 달력 두 달 + 취소 · 적용 — 좁으면 목록은 선택 필드 · 달력 한 달) · Ant RangePicker presets ·
// Carbon · HeroUI · SEED(달력 하나에서 범위) · APG 날짜 고르기 창(버튼 이름에 고른 날짜 · Esc면 버튼으로 포커스)
// 겉은 필터 버튼(36 FilterPick)과 같은 점선 버튼 — 값이 있으면 버튼 안 작은 칸에 미리 정한 범위 이름이나 「2026.11.25 - 2026.11.30」
import { today } from "@internationalized/date";
import { ListBox, Popover as HeroPopover, RangeCalendar } from "@heroui/react";
import { CalendarRange } from "lucide-react";
import { useContext, useState, useSyncExternalStore } from "react";
import { RangeCalendarStateContext } from "react-aria-components";
import { useTimeZone } from "../behavior/aria-router.js";
import { useReady } from "../behavior/use-ready.js";
import { Button } from "../button/Button.js";
import { OptionLine } from "../choice/select-base.js";
import { Select } from "../choice/Select.js";
import { useControlled } from "../choice/use-controlled.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { useScopeAttrs } from "../core/scope.js";
import { PopoverDialogScope } from "../overlay/popover-dialog-scope.js";
import { dateRangeText, readDate } from "./date-text.js";
import { dayCell, WeekKeys } from "./DateField.js";
import { DateRange } from "./DateRange.js";
const EMPTY = { from: "", to: "" };
/** 창 안 배치 — 넓으면 목록 옆 · 달력 두 달, 좁으면 위에 선택 필드 · 달력 한 달(Polaris mdDown) */
const WIDE = "(min-width: 800px)";
const same = (a, b) => a.from === b.from && a.to === b.to;
const RANGE_STATE = RangeCalendarStateContext;
/** 달 제목 「2026년 12월」 — 보이는 첫 달에서 offset만큼(읽는 제목은 react-aria의 숨은 제목) */
function MonthTitle({ offset }) {
    const state = useContext(RangeCalendarStateContext);
    const copy = useCopy().date;
    if (!state)
        return null;
    const d = state.visibleRange.start.add({ months: offset });
    return (_jsx("span", { className: "kui-calendar-title kui-range-month-title", "aria-hidden": "true", children: copy.month(d.year, d.month) }));
}
function useWide() {
    return useSyncExternalStore((cb) => {
        const m = matchMedia(WIDE);
        m.addEventListener("change", cb);
        return () => m.removeEventListener("change", cb);
    }, () => matchMedia(WIDE).matches, () => true);
}
export function DateRangePicker({ label, value, defaultValue = EMPTY, onChange, presets = [], minValue, maxValue, name, form, isDisabled = false, ...rest }) {
    const copy = useCopy();
    const scope = useScopeAttrs();
    const ready = useReady();
    const zone = useTimeZone();
    const wide = useWide();
    const [isOpen, setOpen] = useState(false);
    const [applied, setApplied] = useControlled(value, defaultValue, onChange);
    const [draft, setDraft] = useState(applied);
    const [error, setError] = useState("");
    const [now, setNow] = useState(null);
    const [focused, setFocused] = useState(null);
    const hasValue = Boolean(applied.from || applied.to);
    const appliedPreset = presets.find((p) => same(p.value, applied));
    const shown = appliedPreset?.label ?? dateRangeText(applied.from, applied.to);
    const draftPreset = presets.findIndex((p) => same(p.value, draft));
    const start = readDate(draft.from);
    const end = readDate(draft.to);
    const cal = start && end && start.compare(end) <= 0 ? { start, end } : null;
    const open = (next) => {
        if (next) {
            const t = today(zone);
            setDraft(applied);
            setError("");
            setNow(t);
            setFocused(readDate(applied.from) ?? t);
        }
        setOpen(next);
    };
    /** 창 안에서 고름 — 달력은 시작 날의 달로 */
    const take = (v) => {
        setDraft(v);
        setError("");
        const d = readDate(v.from);
        if (d)
            setFocused(d);
    };
    const apply = () => {
        if (Boolean(draft.from) !== Boolean(draft.to))
            return setError(copy.dateRange.incomplete);
        if (draft.from && draft.to && draft.from > draft.to)
            return setError(copy.dateRange.reversed);
        setOpen(false);
        setApplied(draft.from ? draft : EMPTY);
    };
    const clear = () => {
        setOpen(false);
        setApplied(EMPTY);
    };
    const presetList = presets.length > 0 &&
        (wide ? (_jsx(ListBox, { "aria-label": copy.dateRange.presets, "data-slot": "date-range-presets", className: "kui-list kui-range-presets", selectionMode: "single", 
            // react-aria 기본은 Esc가 고른 것을 지운다 — 창만 닫히게(FilterPick과 같음)
            escapeKeyBehavior: "none", 
            // 열면 고른 범위(없으면 첫 항목)에 포커스
            autoFocus: true, selectedKeys: draftPreset >= 0 ? [String(draftPreset)] : [], onSelectionChange: (keys) => {
                if (keys === "all")
                    return;
                const k = [...keys][0];
                // 고른 것을 다시 누르면 react-aria가 선택을 푼다 — 그대로 둔다
                if (k != null)
                    take(presets[Number(k)].value);
            }, children: presets.map((p, i) => (_jsx(OptionLine, { value: String(i), text: p.label, children: p.label }, i))) })) : (_jsx(Select, { "data-range": "presets", label: copy.dateRange.presets, options: presets.map((p, i) => ({ value: String(i), label: p.label })), value: draftPreset >= 0 ? String(draftPreset) : null, onChange: (v) => v !== null && take(presets[Number(v)].value) })));
    return (_jsxs(_Fragment, { children: [_jsxs(HeroPopover, { isOpen: isOpen, onOpenChange: open, children: [_jsx(Button, { ...domProps(rest, "date-range-picker"), "data-picked": hasValue ? "" : undefined, variant: "outline", startIcon: _jsx(CalendarRange, {}), isDisabled: isDisabled || !ready, children: _jsxs("span", { className: "kui-filter-pick-in", children: [_jsx("span", { className: "kui-filter-pick-name", children: label }), hasValue && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-filter-pick-bar", "aria-hidden": "true" }), _jsx(SrGap, {}), _jsx("span", { className: "kui-filter-pick-value", children: shown })] }))] }) }), _jsx(PopoverDialogScope, { children: _jsx(HeroPopover.Content, { ...scope, "data-slot": "date-range-picker-panel", placement: "bottom start", className: "kui-popover kui-range-panel", children: _jsxs(HeroPopover.Dialog, { "aria-label": label, className: "kui-range-dialog", "data-wide": wide ? "" : undefined, "data-list": wide && presets.length > 0 ? "" : undefined, children: [presetList, _jsxs("div", { className: "kui-range-main", children: [_jsx(DateRange, { label: label, value: draft, onChange: take, minValue: minValue, maxValue: maxValue, errorMessage: error || undefined }), now && (_jsxs(RangeCalendar, { "aria-label": label, className: "kui-calendar kui-range-calendar", value: cal, onChange: (r) => r &&
                                                    take({ from: r.start.toString(), to: r.end.toString() }), focusedValue: focused ?? now, onFocusChange: setFocused, minValue: readDate(minValue) ?? undefined, maxValue: readDate(maxValue) ?? undefined, visibleDuration: { months: wide ? 2 : 1 }, children: [_jsx(RangeCalendar.Heading, { className: "kui-sr-only" }), _jsx(WeekKeys, { state: RANGE_STATE, children: _jsx("div", { className: "kui-range-months", children: (wide ? [0, 1] : [0]).map((m, i, all) => (_jsxs("div", { className: "kui-range-month", children: [_jsxs("div", { className: "kui-range-month-head", children: [i === 0 && (_jsx(RangeCalendar.NavButton, { slot: "previous", className: "kui-calendar-nav" })), _jsx(MonthTitle, { offset: m }), i === all.length - 1 && (_jsx(RangeCalendar.NavButton, { slot: "next", className: "kui-calendar-nav" }))] }), _jsxs(RangeCalendar.Grid, { offset: m ? { months: m } : undefined, children: [_jsx(RangeCalendar.GridHeader, { children: (d) => (_jsx(RangeCalendar.HeaderCell, { className: "kui-calendar-day", children: d })) }), _jsx(RangeCalendar.GridBody, { children: (d) => (_jsx(RangeCalendar.Cell, { date: d, className: "kui-calendar-cell kui-range-cell", render: dayCell(d, now, copy.date.today) })) })] })] }, m))) }) })] }))] }), _jsxs("div", { className: "kui-range-actions", children: [hasValue && (_jsx("span", { className: "kui-range-clear", children: _jsx(Button, { variant: "text", "data-range": "clear", onPress: clear, children: copy.filter.clearOne(label) }) })), _jsx(Button, { variant: "outline", "data-range": "cancel", onPress: () => setOpen(false), children: copy.action.cancel }), _jsx(Button, { "data-range": "apply", onPress: apply, children: copy.dateRange.apply })] })] }) }) })] }), name && (_jsxs(_Fragment, { children: [_jsx("input", { type: "hidden", name: `${name}From`, form: form, value: applied.from }), _jsx("input", { type: "hidden", name: `${name}To`, form: form, value: applied.to })] }))] }));
}
