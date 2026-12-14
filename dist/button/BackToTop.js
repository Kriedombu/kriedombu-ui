"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 맨 위로 — 원본 대런 웹 components/site/back-to-top.tsx를 옮겼다. 템플릿이 화면에 한 번 둔다
// 한 화면 넘게 내렸을 때만 문서에 있고, 같은 세로 줄에 떠 있는 것(토스트 · 하단 바) 위로 비키고, 오버레이가 열린 동안 숨긴다
import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
import { IconButton } from "./IconButton.js";
/** 비킬 것과의 사이 */
const GAP = 8;
/** 스크롤이 이만큼 조용하면 멈춘 것(ms — scrollend가 없는 브라우저도 같게) */
const SETTLE_MS = 200;
/** 토스트가 들어오며 움직이는 시간 */
const AGAIN_MS = 450;
const SCROLL_KEYS = new Set([
    "ArrowUp",
    "ArrowDown",
    "PageUp",
    "PageDown",
    "Home",
    "End",
]);
const AVOID = '[data-slot="toast"], [data-float-avoid]';
const isCovered = () => document.documentElement.hasAttribute("data-kui-overlay");
export function BackToTop({ mainId = "main", offset = 16, label, ...rest }) {
    const copy = useCopy();
    const scope = useScopeAttrs();
    const ref = useRef(null);
    const [far, setFar] = useState(false);
    const [covered, setCovered] = useState(false);
    const [bottom, setBottom] = useState(offset);
    /** 맨 위로 가는 중(누른 뒤 scrollY 0까지) — 다시 보낸 횟수 */
    const going = useRef(null);
    const shown = far && !covered;
    useEffect(() => {
        let settle;
        const update = () => setFar(window.scrollY > window.innerHeight || going.current !== null);
        const onScroll = () => {
            const g = going.current;
            if (g && window.scrollY <= 0)
                going.current = null;
            else if (g) {
                clearTimeout(settle);
                settle = setTimeout(() => {
                    if (going.current !== g)
                        return;
                    if (window.scrollY > 0 && g.retries < 2) {
                        g.retries++;
                        window.scrollTo({ top: 0, behavior: "instant" });
                    }
                    else
                        going.current = null;
                    update();
                }, SETTLE_MS);
            }
            update();
        };
        // 사람이 스크롤을 넘겨받으면 그 자리에서 그만둔다(Enter · Space는 이 버튼을 누르는 키)
        const takeOver = (e) => {
            if (!going.current)
                return;
            if (e instanceof KeyboardEvent && !SCROLL_KEYS.has(e.key))
                return;
            going.current = null;
            // 같은 위치로는 파이어폭스가 부드러운 스크롤을 멈추지 않는다 — 1px 옮겨 멈춘다
            window.scrollTo({ top: window.scrollY - 1, behavior: "instant" });
            update();
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", update);
        window.addEventListener("wheel", takeOver, { passive: true });
        window.addEventListener("touchstart", takeOver, { passive: true });
        window.addEventListener("keydown", takeOver);
        return () => {
            clearTimeout(settle);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", update);
            window.removeEventListener("wheel", takeOver);
            window.removeEventListener("touchstart", takeOver);
            window.removeEventListener("keydown", takeOver);
        };
    }, []);
    // 열린 오버레이가 있으면 숨긴다 — 오버레이 그룹이 <html data-kui-overlay>를 켜고 끈다(:has() 없이)
    useEffect(() => {
        const look = () => setCovered(isCovered());
        look();
        const observer = new MutationObserver(look);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-kui-overlay"],
        });
        return () => observer.disconnect();
    }, []);
    // 비킬 것 — 같은 세로 줄(가로로 겹치는)에 떠 있는 것 가운데 가장 높은 것의 위로
    useEffect(() => {
        if (!shown)
            return;
        let frame = 0;
        const timers = new Set();
        const measure = () => {
            frame = 0;
            const el = ref.current;
            if (!el)
                return;
            const b = el.getBoundingClientRect();
            let next = offset;
            for (const a of document.querySelectorAll(AVOID)) {
                const r = a.getBoundingClientRect();
                if (!r.width || !r.height || r.top >= window.innerHeight)
                    continue;
                if (r.right <= b.left || r.left >= b.right)
                    continue;
                next = Math.max(next, window.innerHeight - r.top + GAP);
            }
            setBottom(Math.round(next));
        };
        const schedule = () => {
            if (!frame)
                frame = requestAnimationFrame(measure);
        };
        const later = () => {
            schedule();
            const t = setTimeout(() => {
                timers.delete(t);
                schedule();
            }, AGAIN_MS);
            timers.add(t);
        };
        const observer = new MutationObserver(later);
        observer.observe(document.body, { childList: true, subtree: true });
        window.addEventListener("resize", schedule);
        schedule();
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
            for (const t of timers)
                clearTimeout(t);
        };
    }, [shown, offset]);
    // 버튼이 아래에서 차지하는 높이 — scroll-padding-bottom(base.css)이 Tab 포커스를 버튼 위에 둔다(SC 2.4.11)
    useEffect(() => {
        const el = ref.current;
        if (!shown || !el)
            return;
        const root = document.documentElement;
        root.style.setProperty("--btt-reach", `${bottom + Math.ceil(el.offsetHeight) + GAP}px`);
        return () => {
            root.style.removeProperty("--btt-reach");
        };
    }, [shown, bottom]);
    if (!shown)
        return null;
    const toTop = () => {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        going.current = { retries: 0 };
        window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
        const main = document.getElementById(mainId) ?? document.querySelector("main");
        main?.focus({ preventScroll: true });
    };
    // 문서 끝에 — 본문 뒤라 Tab 순서가 마지막이고, 감싼 영역(컨테이너)이 고정 위치를 가두지 않는다
    return createPortal(_jsx("div", { ...domProps(rest, "back-to-top"), ...scope, ref: ref, className: "kui-back-to-top", style: { bottom, insetInlineEnd: offset }, children: _jsx(IconButton, { label: label ?? copy.backToTop.label, icon: _jsx(ArrowUp, { size: 16 }), tooltipPlacement: "start", onPress: toTop }) }), document.body);
}
