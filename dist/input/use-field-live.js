"use client";
// 필드의 읽어 주기(명세 20의 0-6 · 05 20-2) — 늘 있는 aria-live="polite" 라이브 리전 하나
//  - 포커스가 그 필드에 있는 채 생긴 오류와 필드를 떠날 때 생긴 오류만 읽는다
//  - 낼 때의 오류는 첫 오류 필드로 옮긴 포커스가 읽으므로 여기서는 읽지 않는다(같은 글을 두 번 읽지 않게)
import { useCallback, useEffect, useRef, useState } from "react";
/** 포커스가 자리 잡기를 기다린다 — 누르는 순간 떠난 필드가 낼 때 다시 포커스를 받으면 읽지 않는다 */
const SETTLE_MS = 150;
/** 읽은 글은 치운다 — 훑어 읽을 때 같은 글이 두 번 나오지 않게 */
const CLEAR_MS = 4000;
export function useFieldLive(rootRef, noteId, hasError) {
    const [live, setLive] = useState("");
    const last = useRef(null);
    const leftAt = useRef(-1);
    const submitAt = useRef(-1);
    const timers = useRef(new Set());
    const later = useCallback((run, ms) => {
        const t = setTimeout(() => {
            timers.current.delete(t);
            run();
        }, ms);
        timers.current.add(t);
    }, []);
    const say = useCallback((text) => {
        setLive(text);
        later(() => setLive((now) => (now === text ? "" : now)), CLEAR_MS);
    }, [later]);
    useEffect(() => {
        const root = rootRef.current;
        if (!root)
            return;
        const out = (e) => {
            if (!root.contains(e.relatedTarget))
                leftAt.current = performance.now();
        };
        const submit = (e) => {
            const form = e.target;
            if (form instanceof HTMLFormElement &&
                (form.contains(root) ||
                    [...form.elements].some((x) => root.contains(x))))
                submitAt.current = performance.now();
        };
        root.addEventListener("focusout", out);
        document.addEventListener("submit", submit, true);
        const pending = timers.current;
        return () => {
            root.removeEventListener("focusout", out);
            document.removeEventListener("submit", submit, true);
            pending.forEach(clearTimeout);
            pending.clear();
        };
    }, [rootRef]);
    // 오류 글은 앱이 준 요소(링크가 든 글)일 수 있어 그려진 글을 읽는다
    useEffect(() => {
        const now = hasError
            ? (document.getElementById(noteId)?.textContent?.trim() ?? "")
            : "";
        const before = last.current;
        last.current = now;
        if (before === null || before === now || !now)
            return;
        const inside = () => Boolean(rootRef.current?.contains(document.activeElement));
        const was = inside();
        if (!was && leftAt.current <= submitAt.current)
            return;
        later(() => {
            if (inside() === was)
                say(now);
        }, SETTLE_MS);
    });
    return { live, say };
}
