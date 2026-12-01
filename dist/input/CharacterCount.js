"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 글자 수 표시(명세 23) — 13 · 14의 옵션으로만 쓴다. 칠 때마다 읽지 않고 넘친 순간과 풀린 순간만 읽는다
import { useEffect, useRef } from "react";
import { useCopy } from "../copy/copy-context.js";
import { counter } from "../core/count-text.js";
import { StatusIcon } from "../status/StatusIcon.js";
export function isOverCount(text, { showCount, countMax, maxLength, countBy }) {
    const max = countMax ?? maxLength;
    return Boolean(showCount) && max !== undefined && counter(countBy)(text) > max;
}
export function CharacterCount({ id, text, countMax, maxLength, countBy, say, }) {
    const copy = useCopy();
    const n = counter(countBy)(text);
    const max = countMax ?? maxLength;
    const over = max !== undefined && n > max;
    const was = useRef(over);
    useEffect(() => {
        if (was.current === over || max === undefined)
            return;
        was.current = over;
        say(over ? copy.count.over(n, max) : copy.count.ok(max));
    }, [over, n, max, say, copy]);
    return (_jsxs("span", { id: id, "data-slot": "character-count", "data-over": over || undefined, className: "kui-char-count", children: [over && _jsx(StatusIcon, { kind: "danger", size: 14 }), max === undefined ? copy.format.number(n) : copy.count.value(n, max)] }));
}
