"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 41 Pagination — 페이지 번호를 링크로(명세 30의 41 · 05 30-4 · 30-9 · 30-10 · 30-11 · 30-12 · 70-7)
// HeroUI Pagination의 마크업 구조(nav · ul · li · 요약)만 쓰고 항목은 앱 링크 — Pagination.Link는 버튼이라 주소가 없다(대런 웹 kit/page-links.tsx:2-3)
// 원본: 대런 웹 kit/page-links.tsx:17-143 · 어드민 kit/pagination.tsx:20-181 · 데모 복원-B.jsx:170-199 · 컴포넌트.css:323-325
import { Pagination as HeroPagination } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { hrefWith } from "../behavior/list-query.js";
import { Select } from "../choice/Select.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
/** 보일 번호 — 처음 · 끝 · 지금 앞뒤 siblings. 한 칸만 비면 그 번호, 더 비면 줄임표(ellipsis) */
export function pageWindow(page, count, siblings = 1) {
    const keep = new Set([1, count]);
    for (let p = page - siblings; p <= page + siblings; p++)
        if (p >= 1 && p <= count)
            keep.add(p);
    const sorted = [...keep].sort((a, b) => a - b);
    const out = [];
    sorted.forEach((p, i) => {
        const prev = sorted[i - 1];
        if (i && p - prev === 2)
            out.push(p - 1);
        else if (i && p - prev > 2)
            out.push("gap");
        out.push(p);
    });
    return out;
}
const LISTS = '[data-slot="data-table"], [data-slot="list"], [data-slot="line-card-list"], [data-slot="undo-list"]';
/** 바로 앞(문서 순서)의 목록 맨 위로 — 맨 위가 화면 위(scroll-padding-top)보다 올라가 있을 때만(대런 pagination.tsx:35-48).
 *  웹킷의 scrollIntoView는 scroll-padding-top을 덜 둬 맨 위가 붙은 헤더 밑에 들어가 — 문서 스크롤이면 그 줄에 맞춘다 */
function toListTop(from, id) {
    if (!from)
        return;
    const target = id
        ? document.getElementById(id)
        : [...document.querySelectorAll(LISTS)]
            .filter((t) => t.compareDocumentPosition(from) & Node.DOCUMENT_POSITION_FOLLOWING)
            .at(-1);
    if (!target)
        return;
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (target.getBoundingClientRect().top >= pad)
        return;
    target.scrollIntoView({ block: "start" });
    const off = target.getBoundingClientRect().top - pad;
    if (Math.abs(off) >= 1)
        window.scrollBy({ top: off, behavior: "instant" });
}
const plain = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
export function Pagination({ page: rawPage, size, total, path, query, pageParam = "page", hrefFor, label, unit, siblings = 1, onNavigate, scrollTargetId, pageSizes, sizeParam = "size", onSizeChange, ...rest }) {
    const copy = useCopy().pagination;
    const root = useRef(null);
    const moved = useRef(false);
    /** 누른 뒤 지킬 문서 위치 — 웹킷에서 Next가 새 페이지를 그리며 문서를 맨 위로 옮긴다(scroll={false}여도 · 잼 2026-11-27) */
    const keep = useRef(null);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const count = size > 0 ? Math.max(1, Math.ceil(total / size)) : 1;
    const over = page > count;
    const at = Math.min(page, count);
    const u = unit ?? copy.unit;
    // 새 페이지가 그려진 직후(페인트 전)에 누른 때 정한 위치로 — 목록 맨 위 또는 그대로(명세 41 동작)
    useLayoutEffect(() => {
        const y = keep.current;
        keep.current = null;
        if (y !== null && Math.abs(window.scrollY - y) >= 1)
            window.scrollTo({ top: y, behavior: "instant" });
    }, [page]);
    // 눌러서 그 링크가 사라지면(끝 페이지의 다음) 포커스를 지금 페이지로(복원-B 173-174)
    useEffect(() => {
        if (!moved.current)
            return;
        moved.current = false;
        const now = document.activeElement;
        if (now && now !== document.body && now.isConnected)
            return;
        const here = [
            ...(root.current?.querySelectorAll('[aria-current="page"], .kui-pager-now') ?? []),
        ].find((e) => e.offsetParent);
        here?.focus();
    }, [page]);
    if (!over && count <= 1 && !(pageSizes && total > 0))
        return null;
    const href = (p) => hrefFor
        ? hrefFor(p)
        : hrefWith(path ?? "", query ?? {}, { [pageParam]: p > 1 ? String(p) : null }, { keepPage: true });
    const go = (p) => (e) => {
        if (!plain(e))
            return;
        moved.current = true;
        onNavigate?.(p, e);
        toListTop(root.current, scrollTargetId);
        keep.current = window.scrollY;
    };
    const link = (p, children, extra = {}) => (_jsx(AppLink, { href: href(p), scroll: false, prefetch: false, onClick: go(p), className: "kui-pager-link", ...extra, children: children }));
    const prevIn = (_jsxs(_Fragment, { children: [_jsx(ChevronLeft, { size: 16, "aria-hidden": "true" }), copy.prev, _jsx("span", { className: "kui-sr-only", children: copy.pageSuffix })] }));
    const nextIn = (_jsxs(_Fragment, { children: [copy.next, _jsx("span", { className: "kui-sr-only", children: copy.pageSuffix }), _jsx(ChevronRight, { size: 16, "aria-hidden": "true" })] }));
    // 첫 페이지의 이전 · 끝 페이지의 다음은 자리만 남기고 숨긴다(흐리면 대비 2.52 — page-links.tsx:6)
    const spot = (children) => (_jsx("span", { className: "kui-pager-link", "data-spot": "", "aria-hidden": "true", children: children }));
    const prev = at > 1 && !over
        ? link(page - 1, prevIn, { "data-nav": "" })
        : over
            ? link(count, prevIn, { "data-nav": "" })
            : spot(prevIn);
    const next = at < count && !over
        ? link(page + 1, nextIn, { "data-nav": "" })
        : spot(nextIn);
    const fmt = (n) => n.toLocaleString("ko-KR");
    const numbers = count > 1 ? (_jsxs(HeroPagination.Content, { className: "kui-pager-list", "data-wide": "", children: [_jsx(HeroPagination.Item, { className: "kui-pager-item", children: prev }), pageWindow(at, count, siblings).map((p, i) => p === "gap" ? (_jsx(HeroPagination.Item, { className: "kui-pager-item", children: _jsx("span", { className: "kui-pager-gap", "aria-hidden": "true", children: "\u2026" }) }, `gap-${i}`)) : (_jsx(HeroPagination.Item, { className: "kui-pager-item", children: link(p, _jsx("span", { className: "kui-pager-num", "data-text": fmt(p), children: fmt(p) }), {
                    "aria-label": copy.page(p),
                    "aria-current": p === page ? "page" : undefined,
                }) }, p))), _jsx(HeroPagination.Item, { className: "kui-pager-item", children: next })] })) : null;
    const narrow = count > 1 ? (_jsxs(HeroPagination.Content, { className: "kui-pager-list", "data-narrow": "", children: [_jsx(HeroPagination.Item, { className: "kui-pager-item", children: prev }), _jsx(HeroPagination.Item, { className: "kui-pager-item", children: _jsxs("span", { className: "kui-pager-now", tabIndex: -1, children: [_jsx("span", { className: "kui-sr-only", children: copy.of(count) }), fmt(at), _jsxs("span", { "aria-hidden": "true", children: [" / ", fmt(count)] }), _jsx("span", { className: "kui-sr-only", children: copy.pageSuffix })] }) }), _jsx(HeroPagination.Item, { className: "kui-pager-item", children: next })] })) : over ? (_jsx(HeroPagination.Content, { className: "kui-pager-list", "data-both": "", children: _jsx(HeroPagination.Item, { className: "kui-pager-item", children: link(1, copy.firstPage, { "data-nav": "" }) }) })) : null;
    const sizeHref = (v) => hrefWith(path ?? "", query ?? {}, { [sizeParam]: String(v), [pageParam]: null }, { keepPage: true });
    const a = total === 0 ? 0 : (page - 1) * size + 1;
    const b = Math.min(page * size, total);
    return (_jsx("div", { ...domProps(rest, "pagination"), ref: root, className: "kui-pager-box", children: _jsxs(HeroPagination, { "aria-label": label ?? copy.label, "data-slot": "pagination-nav", className: "kui-pager", children: [_jsxs(HeroPagination.Summary, { className: "kui-pager-summary", children: [_jsx("span", { children: over ? copy.missing(total, u) : copy.summary(a, b, total, u) }), pageSizes && pageSizes.length > 0 && (_jsxs("span", { className: "kui-pager-size", children: [_jsx(Select, { label: copy.size, isLabelHidden: true, width: "fit", options: pageSizes.map((v) => ({
                                        value: String(v),
                                        label: copy.sizeOption(v),
                                    })), value: String(size), onChange: (v) => {
                                        if (!v)
                                            return;
                                        const n = Number(v);
                                        if (onSizeChange)
                                            return onSizeChange(n);
                                        root.current
                                            ?.querySelector(`a[data-size-to="${n}"]`)
                                            ?.click();
                                    } }), !onSizeChange && path !== undefined && (_jsx("span", { hidden: true, children: pageSizes.map((v) => (_jsx(AppLink, { href: sizeHref(v), replace: true, scroll: false, prefetch: false, tabIndex: -1, "data-size-to": v }, v))) }))] }))] }), numbers, narrow] }) }));
}
