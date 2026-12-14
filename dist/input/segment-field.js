"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 세그먼트 필드의 바탕 — 17 DateField · 26 TimeField가 함께 쓴다. 밖으로 내보내지 않는다
//  - 일부만 채우면 값은 ""이고 글은 남는다(05 20-17) — react-aria는 세그먼트 하나를 지워도 옛 값을 알리지 않고 지키므로
//    안쪽 값(inner)과 앱에 알린 글(text)을 따로 둔다
import { useContext, useEffect, useLayoutEffect, useRef, useState, } from "react";
import { flushSync } from "react-dom";
import { DateFieldStateContext, DateInput, DateSegment, TimeFieldStateContext, } from "react-aria-components";
import { focusFirstError } from "../behavior/forms.js";
import { useCopy } from "../copy/copy-context.js";
import { useReady } from "../behavior/use-ready.js";
import { readDate } from "./date-text.js";
import { useRenderState } from "../core/render-state.js";
/** 세그먼트의 지금 — "" 빔 · partial 일부 · 글 다 참 · null 없는 날짜를 치는 중 */
function statusOf(state, isTime) {
    const parts = state.segments.filter((s) => s.isEditable);
    const blank = parts.filter((s) => s.isPlaceholder).length;
    if (blank === parts.length)
        return "";
    if (blank)
        return "partial";
    if (isTime) {
        const n = (type) => parts.find((s) => s.type === type)?.value;
        const half = n("dayPeriod");
        const hour = n("hour") ?? 0;
        const h = half === undefined ? hour : (hour % 12) + (half ? 12 : 0);
        return [h, n("minute") ?? 0]
            .map((v) => String(v).padStart(2, "0"))
            .join(":");
    }
    const v = state.value;
    if (!v)
        return null;
    const same = parts.every((s) => Number(s.text) === v[s.type]);
    return same ? (readDate(v.toString().slice(0, 10))?.toString() ?? null) : null;
}
/**
 * 세그먼트 사이 글 — 런타임 ICU가 준 구분자를 그리지 않고 시스템이 정한다(05 여쭘-2 「2026.11.25」 · 15 「오전 9:05」).
 * ICU · CLDR 버전마다 구분자가 다르다(CLDR 48까지 한국어 날짜 「2026. 11. 25.」 · CLDR 49부터 「2026/11/25」) —
 * 서버(Node의 ICU)와 브라우저(제 ICU)의 버전이 다르면 서버 HTML과 첫 렌더의 글이 갈려 하이드레이션이 깨진다(React #418).
 * 날짜: 세그먼트 사이 점 하나. 시각: 시 · 분 · 초 사이 「:」, 그 밖의 사이(오전/오후 ↔ 시) 빈칸. 첫 세그먼트 앞 · 끝 세그먼트 뒤는 그리지 않음(null)
 */
function literalText(segments, segment) {
    const i = segments.indexOf(segment);
    // 한 틈에 literal이 여럿일 수 있다(react-aria가 시각 세그먼트를 방향 글자 U+2066 · U+2069 literal로 따로 래퍼) — 틈마다 첫 literal만 그린다
    if (i < 0 || segments[i - 1]?.type === "literal")
        return null;
    const prev = segments.slice(0, i).findLast((s) => s.type !== "literal");
    const next = segments.slice(i + 1).find((s) => s.type !== "literal");
    if (!prev || !next)
        return null;
    const clock = ["hour", "minute", "second"];
    if (clock.includes(prev.type) && clock.includes(next.type))
        return ":";
    const day = ["year", "month", "day"];
    if (day.includes(prev.type) && day.includes(next.type))
        return ".";
    return " ";
}
/**
 * 오전/오후 세그먼트 · 시 세그먼트의 글 — 런타임 ICU가 준 글(segment.text · react-aria의 aria-valuetext)을 쓰지 않고 시스템 문구(copy.time.am · pm)로 만든다.
 * 같은 Node · 같은 CLDR이어도 브라우저 빌드에 따라 오전/오후 글이 다르다(리눅스 웹킷 한 기계에서 「PM 2:30」 — 서버 HTML 「오후」와 갈려 React #418 ·
 * 2026-12-03). 세그먼트 사이 글(literalText)과 같은 결정 — 보이는 형식은 시스템이 만든다.
 * text = 그리는 글(오전/오후 세그먼트만 — 시 · 분은 react-aria가 숫자로 만든 글 그대로) · valueText = aria-valuetext(오전/오후 · 시 — 값이 있을 때)
 * 값: 오전 0 · 오후 1(react-stately IncompleteDate) · 비면 react-aria의 자리 표시자 값(00:00 — 오전)
 */
function timeText(segments, segment, copy) {
    const half = (s) => (s?.value === 1 ? copy.pm : copy.am);
    if (segment.type === "dayPeriod") {
        const text = half(segment);
        return { text, valueText: segment.isPlaceholder ? undefined : text };
    }
    if (segment.type === "hour" && !segment.isPlaceholder) {
        const day = segments.find((s) => s.type === "dayPeriod");
        // react-aria는 시 세그먼트를 「오후 2시」(12시간) · 「14시」(24시간)로 읽힌다 — 같은 형식을 시스템 글로
        return {
            valueText: day
                ? `${half(day)} ${segment.value}${copy.hourUnit}`
                : `${segment.value}${copy.hourUnit}`,
        };
    }
    return null;
}
function Part({ segment, onStatus, }) {
    const date = useContext(DateFieldStateContext);
    const time = useContext(TimeFieldStateContext);
    const state = date ?? time;
    const status = state ? statusOf(state, !date) : null;
    const isFirst = state?.segments.find((s) => s.isEditable)?.type === segment.type;
    const told = useRef(onStatus);
    const copy = useCopy().time;
    const own = state ? timeText(state.segments, segment, copy) : null;
    const ref = useRef(null);
    // aria-valuetext는 react-aria가 세그먼트 속성으로 덮어 써 전달할 수 없다 — 그린 뒤 같은 커밋에서 시스템 글로 바꾼다(Slider와 같은 길)
    useLayoutEffect(() => {
        const el = ref.current;
        const v = own?.valueText;
        if (el && v !== undefined && el.getAttribute("aria-valuetext") !== v)
            el.setAttribute("aria-valuetext", v);
    });
    useEffect(() => {
        told.current = onStatus;
    });
    useEffect(() => {
        if (isFirst)
            told.current(status);
    }, [isFirst, status]);
    if (segment.type === "literal") {
        const text = state ? literalText(state.segments, segment) : null;
        if (text === null)
            return null;
        return (_jsx("span", { "aria-hidden": "true", className: "kui-date-literal", "data-kind": text === " " ? "space" : "mark", children: text === " " ? "\u00a0" : text }));
    }
    return (_jsx(DateSegment, { ref: ref, segment: segment, className: "kui-date-segment", "data-focus-target": isFirst ? "" : undefined, children: own?.text ?? segment.text }));
}
/**
 * 오전/오후 세그먼트에 친 글자 — react-aria는 런타임 ICU의 오전/오후 글(「오전」 · 어떤 엔진은 「AM」)과 맞춘다. 시스템 글(copy.time)과 먼저 맞춰
 * 엔진과 상관없이 「오」 → 오전(react-aria의 한국어 동작과 같음 — 둘 다 「오」로 시작하면 앞의 오전)으로 고른다. 맞지 않는 글자는 react-aria에 그대로
 */
function useSystemPeriodKeys(ref) {
    const time = useContext(TimeFieldStateContext);
    const copy = useCopy().time;
    useEffect(() => {
        const root = ref.current;
        if (!root || !time)
            return;
        /** 오전/오후 세그먼트이고 친 글이 시스템 글의 앞이면 그 값(오전 0 · 오후 1) */
        const pick = (e) => {
            const el = e.target;
            if (!(el instanceof HTMLElement) || el.dataset.type !== "dayPeriod")
                return null;
            if (!e.data || time.isDisabled || time.isReadOnly)
                return null;
            const v = copy.am.startsWith(e.data)
                ? 0
                : copy.pm.startsWith(e.data)
                    ? 1
                    : null;
            return v === null ? null : { el, v };
        };
        const choose = (el, v) => {
            time.setSegment("dayPeriod", v);
            // react-aria처럼 다음 세그먼트로
            const all = [...root.querySelectorAll("[data-type]")].filter((x) => x.dataset.type !== "literal");
            all[all.indexOf(el) + 1]?.focus();
        };
        // 조합(한글 입력기 · 파이어폭스는 「오」를 조합 글로 넣음) — 조합 글은 막을 수 없어 넣기 전 글을 두었다가 되돌린다(react-aria와 같은 길)
        const before = new WeakMap();
        const onBeforeInput = (e) => {
            if (e.inputType === "insertCompositionText") {
                if (e.target instanceof HTMLElement)
                    before.set(e.target, e.target.textContent);
                return;
            }
            if (e.inputType !== "insertText")
                return;
            const hit = pick(e);
            if (!hit)
                return;
            e.preventDefault();
            e.stopPropagation();
            choose(hit.el, hit.v);
        };
        const onInput = (e) => {
            if (!(e instanceof InputEvent) || e.inputType !== "insertCompositionText")
                return;
            const hit = pick(e);
            if (!hit)
                return;
            e.stopPropagation();
            if (before.has(hit.el))
                hit.el.textContent = before.get(hit.el) ?? "";
            choose(hit.el, hit.v);
        };
        root.addEventListener("beforeinput", onBeforeInput, true);
        root.addEventListener("input", onInput, true);
        return () => {
            root.removeEventListener("beforeinput", onBeforeInput, true);
            root.removeEventListener("input", onInput, true);
        };
    }, [ref, time, copy]);
}
export function SegmentInput({ onStatus, }) {
    const ref = useRef(null);
    useSystemPeriodKeys(ref);
    return (_jsx(DateInput, { ref: ref, className: "kui-date-input", children: (segment) => _jsx(Part, { segment: segment, onStatus: onStatus }) }));
}
export function useSegmentValue({ value, defaultValue, read, write, isOutside, onChange, form, rootRef, }) {
    const ready = useReady();
    const show = (v) => (v === null ? "" : write(v));
    const [inner, setInner] = useRenderState(() => read(value ?? defaultValue));
    /** 앱에 알린 글 */
    const [text, setText] = useRenderState(() => show(inner));
    const [seen, setSeen] = useState(value);
    if (value !== undefined && value !== seen) {
        setSeen(value);
        const next = read(value);
        if (show(next) !== text) {
            setText(show(next));
            setInner(next);
        }
    }
    const [partial, setPartial] = useState(false);
    /** 일부만 채운 채 냈다 · 떠났다 */
    const [tried, setTried] = useState(false);
    const [left, setLeft] = useState(false);
    const onStatus = (status) => {
        if (status === null)
            return;
        const isPart = status === "partial";
        if (isPart !== partial)
            setPartial(isPart);
        if (!isPart && tried)
            setTried(false);
        const next = isPart ? "" : status;
        if (!isOutside(next) && left)
            setLeft(false);
        if (next === text)
            return;
        setText(next);
        onChange?.(next);
    };
    // 하이드레이션 전에 포커스를 둔 세그먼트 — 웹킷은 포커스가 있는 채 편집할 수 있게 바뀐 요소에 글을 넣지 못한다. 다시 포커스를 준다
    useEffect(() => {
        const el = document.activeElement;
        if (!ready || !(el instanceof HTMLElement))
            return;
        if (!el.isContentEditable || !rootRef.current?.contains(el))
            return;
        el.blur();
        el.focus({ preventScroll: true });
    }, [ready, rootRef]);
    // 낼 때 — 일부만 채운 필드는 값이 ""라 앱이 알 수 없다. 오류를 바로 그려 focusFirstError가 찾게 하고 브라우저가 내는 것은 막는다
    useEffect(() => {
        if (!partial)
            return;
        const submit = (e) => {
            const f = e.target;
            const root = rootRef.current;
            if (!(f instanceof HTMLFormElement) || !root)
                return;
            if (!f.contains(root) && (!form || f.id !== form))
                return;
            flushSync(() => setTried(true));
            e.preventDefault();
            setTimeout(() => {
                if (!document.activeElement?.closest('[data-invalid="true"]'))
                    focusFirstError(f);
            });
        };
        document.addEventListener("submit", submit, true);
        return () => document.removeEventListener("submit", submit, true);
    }, [partial, form, rootRef]);
    return {
        ready,
        inner,
        setInner,
        text,
        onStatus,
        isIncomplete: partial && tried,
        isOutOfRange: left && isOutside(text),
        // 들어올 때 — 범위 안이면 다시 떠날 때까지 치는 중의 값을 오류로 보지 않는다
        onFocus: () => setLeft((was) => was && isOutside(text)),
        onBlur: () => setLeft(true),
    };
}
