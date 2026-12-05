"use client";
import { useEffect, useState, useSyncExternalStore, } from "react";
import { observeSize } from "../core/observe-size.js";
const RM = "(prefers-reduced-motion: reduce)";
/** 움직임 줄이기 — 서버와 붙기 전은 true(첫 그림이 튀지 않게 · 명세 107) */
export function useReducedMotion() {
    return useSyncExternalStore((cb) => {
        const m = matchMedia(RM);
        m.addEventListener("change", cb);
        return () => m.removeEventListener("change", cb);
    }, () => matchMedia(RM).matches, () => true);
}
/** 요소 폭(px) — 첫 그림에서는 0 */
export function useWidth(ref) {
    const [w, setW] = useState(0);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        return observeSize(el, (es) => {
            const e = es.at(-1);
            if (e)
                setW(Math.round(e.contentRect.width));
        });
    }, [ref]);
    return w;
}
