"use client";
// 114 쪽 변수 — 떠 있는 것의 높이를 <html>에 적는다(명세 40의 114 · 05 40-37). 초점 · 앵커 · 따라오는 판이 가리지 않게
//  - --kui-header-h: 머리글(80)이 잰 높이. 적는 이가 둘이면 큰 것
//  - --kui-float-h: 아래 막대(60) · SplitPane의 이동 단추 줄. 한 화면에 아래 막대는 하나라 합이 아니라 큰 것, 둘이면 개발 때 경고
//  - --kui-top-h: 셸 밖 최소 높이에서 빼는 위 띠(55 strip) + 앱의 검토 막대 — 둘 다 쌓이므로 합
// 지우면(막대가 사라지면) 기본값(CSS의 4rem · 0px)으로 돌아간다
// 머리글 · 아래 막대가 있는 동안 키보드 초점이 그 뒤에 가리면 문서를 민다(108 — 웹킷 보정)
import { useEffect } from "react";
import { observeSize } from "../core/observe-size.js";
const writers = {
    "--kui-header-h": new Map(),
    "--kui-float-h": new Map(),
    "--kui-top-h": new Map(),
};
const SUM = {
    "--kui-header-h": false,
    "--kui-float-h": false,
    "--kui-top-h": true,
};
function write(name) {
    const all = [...writers[name].values()];
    const root = document.documentElement.style;
    if (!all.length)
        return root.removeProperty(name);
    const v = SUM[name] ? all.reduce((a, b) => a + b, 0) : Math.max(...all);
    root.setProperty(name, `${v}px`);
}
/** 붙은(fixed · sticky) 것 안 — 문서를 밀어도 자리가 그대로라 가려짐을 따지지 않는다 */
function isPinned(el) {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
        const p = getComputedStyle(n).position;
        if (p === "fixed" || p === "sticky")
            return true;
    }
    return false;
}
/** 108 — Tab 초점이 붙은 머리글 · 아래 막대에 가리면 문서를 민다(WCAG 2.4.11).
 *  html의 scroll-padding(108 CSS)이 하는 일인데 웹킷은 Tab 초점의 스크롤에 그 값을 쓰지 않는다(잼 2026-11-27 — 2A 점수 칸).
 *  다른 엔진은 이미 보이는 자리라 아무 일도 하지 않는다. 화면보다 큰 칸은 위쪽이 보이게 */
function reveal(el) {
    if (document.activeElement !== el)
        return;
    if (isPinned(el))
        return;
    const s = getComputedStyle(document.documentElement);
    const top = parseFloat(s.scrollPaddingTop) || 0;
    const bottom = window.innerHeight - (parseFloat(s.scrollPaddingBottom) || 0);
    const r = el.getBoundingClientRect();
    let d = 0;
    if (r.bottom > bottom)
        d = Math.min(r.bottom - bottom, r.top - top);
    else if (r.top < top)
        d = r.top - top;
    if (Math.abs(d) >= 1)
        window.scrollBy({ top: d, behavior: "instant" });
}
/** 마지막 Tab 누름 — Tab으로 온 초점만 민다(코드 초점 · preventScroll은 앱이 고른 자리) */
let tabAt = -Infinity;
const onKeyDown = (e) => {
    if (e.key === "Tab")
        tabAt = performance.now();
};
const onFocusIn = (e) => {
    const el = e.target;
    if (!(el instanceof HTMLElement) || performance.now() - tabAt > 500)
        return;
    // 엔진이 초점 스크롤을 마친 다음 프레임에 본다
    requestAnimationFrame(() => reveal(el));
};
/** 머리글 · 아래 막대를 적는 이가 있는 동안만 본다 */
let watching = 0;
function watchFocus() {
    if (!watching++) {
        document.addEventListener("keydown", onKeyDown, true);
        document.addEventListener("focusin", onFocusIn);
    }
    return () => {
        if (--watching)
            return;
        document.removeEventListener("keydown", onKeyDown, true);
        document.removeEventListener("focusin", onFocusIn);
    };
}
/** 요소의 높이(테두리까지)를 쪽 변수에 적는다 — `isActive`가 거짓이거나 요소가 사라지면 걷는다 */
export function usePageVar(name, ref, isActive = true) {
    useEffect(() => {
        const el = ref.current;
        if (!el || !isActive)
            return;
        const me = Symbol(name);
        const map = writers[name];
        const measure = () => {
            // 감춘(display:none) 막대는 0
            map.set(me, el.getClientRects().length ? el.offsetHeight : 0);
            write(name);
        };
        measure();
        if (process.env.NODE_ENV !== "production" &&
            name === "--kui-float-h" &&
            map.size > 1)
            console.warn("kriedombu-ui: --kui-float-h를 적는 막대가 둘 이상입니다 — 큰 값만 씁니다(05 40-37)");
        const stop = observeSize(el, measure, { box: "border-box" });
        const unwatch = name === "--kui-top-h" ? null : watchFocus();
        return () => {
            stop();
            map.delete(me);
            write(name);
            unwatch?.();
        };
    }, [name, ref, isActive]);
}
/** 붙은 머리글 안에 초점이 있는 동안 <html data-focus-in-header> — 위 여백을 0으로(글자마다 화면이 밀리지 않게) */
export function useFocusInHeader(ref) {
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const html = document.documentElement;
        const on = () => html.setAttribute("data-focus-in-header", "");
        const off = (e) => {
            if (!el.contains(e.relatedTarget))
                html.removeAttribute("data-focus-in-header");
        };
        el.addEventListener("focusin", on);
        el.addEventListener("focusout", off);
        return () => {
            el.removeEventListener("focusin", on);
            el.removeEventListener("focusout", off);
            html.removeAttribute("data-focus-in-header");
        };
    }, [ref]);
}
