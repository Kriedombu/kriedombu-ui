"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 91 슬라이드(가로 넘김 줄) — 가로 스크롤 스냅 + 이전 · 다음 단추 + 점. 대런 웹 components/kit/rail.tsx:35-270
// 저절로 넘기지 않는다(WCAG 2.2.2) · 단추는 한 화면씩 · 끝에 닿은 단추는 aria-disabled(초점이 남는다) · 다 들어가면 단추 · 점을 그리지 않는다
// 터치 = (hover: none)에서는 점만(점이 없으면 단추) · 점은 20까지, 넘으면 「n / m」(05 40-21)
// 역할: 제목으로 이름 붙은 region(section) + 초점 받는 목록(이름 rail.list). 칸이 모두 DOM에 있고 목록으로 읽히는 가로 스크롤 줄이라
//   APG Carousel(슬라이드 group · roledescription)을 쓰지 않는다 — 캐러셀이라 밝히고 슬라이드 역할을 빠뜨리던 꼴을 걷음(D5 찾은 것 7 · 22)
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useId, useRef, useState, } from "react";
import { buttonAttrs } from "../button/attrs.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
const MAX_DOTS = 20;
export function Rail({ title, headingLevel = 2, description, action, label, controls = "header", hasControls = true, hasDots = true, children, ...rest }) {
    const copy = useCopy();
    const id = useId();
    const ref = useRef(null);
    const items = Children.toArray(children);
    const name = label ?? (typeof title === "string" ? title : copy.rail.fallback);
    const [view, setView] = useState({
        page: 0,
        pages: 1,
        start: true,
        end: true,
    });
    const measure = useCallback(() => {
        const el = ref.current;
        // 폭 0(접힌 칸 안)은 재지 않는다 — 나누면 쪽 수가 무한대(대런 :89-93)
        if (!el || el.clientWidth <= 0)
            return;
        const width = el.clientWidth;
        const max = el.scrollWidth - width;
        const pages = max <= 4 ? 1 : Math.ceil(el.scrollWidth / width - 0.05);
        const start = el.scrollLeft <= 4;
        const end = el.scrollLeft >= max - 4;
        const page = end
            ? pages - 1
            : Math.min(pages - 1, Math.round(el.scrollLeft / width));
        setView((v) => v.page === page && v.pages === pages && v.start === start && v.end === end
            ? v
            : { page, pages, start, end });
    }, []);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, [measure]);
    // 칸 수가 바뀌면 다시 잰다(줄 폭은 그대로라 관찰이 부르지 않는다)
    useEffect(measure, [measure, items.length]);
    if (!items.length)
        return null;
    const go = (page) => {
        const el = ref.current;
        if (!el)
            return;
        const max = el.scrollWidth - el.clientWidth;
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollTo({
            left: Math.max(0, Math.min(max, page * el.clientWidth)),
            behavior: reduce ? "auto" : "smooth",
        });
    };
    const many = view.pages > 1;
    const showButtons = hasControls && many;
    const arrow = buttonAttrs({ variant: "outline", isIconOnly: true });
    const H = `h${headingLevel}`;
    const prev = (_jsx("button", { type: "button", ...arrow, "aria-label": copy.rail.prev(name), "aria-controls": `${id}-list`, "aria-disabled": view.start || undefined, "data-slot": "rail-prev", className: "kui-button kui-rail-arrow", onClick: () => !view.start && go(view.page - 1), children: _jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: _jsx(ChevronLeft, {}) }) }));
    const next = (_jsx("button", { type: "button", ...arrow, "aria-label": copy.rail.next(name), "aria-controls": `${id}-list`, "aria-disabled": view.end || undefined, "data-slot": "rail-next", className: "kui-button kui-rail-arrow", onClick: () => !view.end && go(view.page + 1), children: _jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: _jsx(ChevronRight, {}) }) }));
    const dots = hasDots && many ? (view.pages <= MAX_DOTS ? (_jsx("div", { role: "group", "aria-label": copy.rail.pages(name), "data-slot": "rail-dots", className: "kui-rail-dots", children: Array.from({ length: view.pages }, (_, i) => (_jsx("button", { type: "button", "aria-label": copy.rail.page(i + 1), "aria-current": i === view.page ? "true" : undefined, className: "kui-rail-dot", onClick: () => go(i), children: _jsx("span", { className: "kui-rail-mark", "aria-hidden": "true" }) }, i))) })) : (_jsxs("p", { "data-slot": "rail-count", className: "kui-rail-count", children: [_jsxs("span", { className: "kui-sr-only", children: [copy.rail.pages(name), " "] }), view.page + 1, " / ", view.pages] }))) : null;
    return (_jsxs("section", { ...domProps(rest), "data-slot": "rail", "aria-labelledby": `${id}-title`, "data-controls": controls, "data-touch-buttons": !hasDots || undefined, className: "kui-rail", children: [_jsxs("div", { className: "kui-rail-head", children: [_jsxs("div", { className: "kui-rail-intro", children: [_jsx(H, { id: `${id}-title`, className: "kui-rail-title", children: title }), description && (_jsx("div", { className: "kui-rail-description", children: description }))] }), (action || (controls === "header" && showButtons)) && (_jsxs("div", { className: "kui-rail-controls", "data-slot": "rail-controls", children: [action, controls === "header" && showButtons && (_jsxs("span", { className: "kui-rail-buttons", children: [prev, next] }))] }))] }), _jsx("ul", { id: `${id}-list`, ref: ref, tabIndex: 0, "aria-label": copy.rail.list(name), onScroll: measure, className: "kui-rail-list", "data-slot": "rail-list", children: items.map((child, i) => (_jsx("li", { className: "kui-rail-item", children: child }, i))) }), controls === "footer" && many && (showButtons || dots) ? (_jsxs("div", { className: "kui-rail-foot", "data-slot": "rail-foot", children: [showButtons && _jsx("span", { className: "kui-rail-buttons", children: prev }), dots, showButtons && _jsx("span", { className: "kui-rail-buttons", children: next })] })) : (dots)] }));
}
