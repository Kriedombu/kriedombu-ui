"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 51 Disclosure · DisclosureGroup · LatestFold — 펼치는 카드 · 공지 접기(명세 40의 51 · 05 40-7 · 40-8 · 40-9)
// line = HeroUI Accordion · card · divided = details/summary(자바스크립트 없이 열림) · Disclosure · LatestFold = HeroUI Disclosure
// 펼침 모션은 모든 variant가 같은 값(150ms · card.css 「51 펼침 모션」). card · divided는 line(HeroUI Accordion ·
// react-aria useDisclosure)과 같은 법: 자바스크립트가 펼친 안의 높이를 측정해 주고 CSS가 높이 · 투명도를 전환한다(세 엔진).
// ::details-content + interpolate-size는 Chromium만이라 쓰지 않는다. 자바스크립트가 없으면 모션 없이 열림
// 원본: 대런 웹 components/home/notice-fold.tsx:29-109 · app/(site)/faq/page.tsx:67-90 · components/kit/narrow-fold.tsx:19-75 · 복원-D:250-252
import { Accordion, Disclosure as HeroDisclosure } from "@heroui/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState, } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { StableLabel } from "../button/StableLabel.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { observeSize } from "../core/observe-size.js";
const GroupContext = createContext({
    variant: "line",
    headingLevel: 3,
});
export function DisclosureGroup({ variant = "line", expandedKeys, defaultExpandedKeys, onExpandedChange, allowsMultipleExpanded = false, headingLevel = 3, children, ...rest }) {
    const [inner, setInner] = useState(() => new Set(defaultExpandedKeys ?? []));
    const open = expandedKeys ? new Set(expandedKeys) : inner;
    if (variant !== "line") {
        const toggle = (id, on) => {
            const next = new Set(open);
            if (on)
                next.add(id);
            else
                next.delete(id);
            if (!expandedKeys)
                setInner(next);
            onExpandedChange?.(next);
        };
        return (_jsx(GroupContext.Provider, { value: { variant, open, toggle, headingLevel }, children: _jsx("ul", { ...domProps(rest, "disclosure-group"), "data-variant": variant, className: "kui-faq", children: children }) }));
    }
    return (_jsx(GroupContext.Provider, { value: { variant, headingLevel }, children: _jsx(Accordion, { ...domProps(rest, "disclosure-group"), "data-variant": "line", className: "kui-fold-group", hideSeparator: true, allowsMultipleExpanded: allowsMultipleExpanded, ...(expandedKeys && { expandedKeys: new Set(expandedKeys) }), ...(defaultExpandedKeys && {
                defaultExpandedKeys: new Set(defaultExpandedKeys),
            }), onExpandedChange: (k) => onExpandedChange?.(new Set([...k].map(String))), children: children }) }));
}
export function DisclosureItem({ id, title, meta, isDisabled = false, children, ...rest }) {
    const g = useContext(GroupContext);
    if (g.variant !== "line") {
        const isOpen = g.open?.has(id) ?? false;
        return (_jsx(FoldDetails, { rest: rest, isOpen: isOpen, isDisabled: isDisabled, onToggle: (on) => {
                if (on !== isOpen)
                    g.toggle?.(id, on);
            }, head: _jsxs("span", { className: "kui-faq-head", children: [meta && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-fold-meta", children: meta }), _jsx(SrGap, {})] })), _jsx("span", { className: "kui-faq-title", children: title })] }), children: children }));
    }
    return (_jsxs(Accordion.Item, { ...domProps(rest), id: id, isDisabled: isDisabled, className: "kui-fold-item", children: [_jsx(Accordion.Heading, { level: g.headingLevel, className: "kui-fold-heading", children: _jsxs(Accordion.Trigger, { className: "kui-fold-trigger", children: [_jsxs("span", { className: "kui-fold-head", children: [meta && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-fold-meta", children: meta }), _jsx(SrGap, {})] })), _jsx("span", { className: "kui-fold-title", children: title })] }), _jsx(Accordion.Indicator, { className: "kui-fold-chevron" })] }) }), _jsx(Accordion.Panel, { className: "kui-fold-panel", children: _jsx(Accordion.Body, { className: "kui-fold-body", children: children }) })] }));
}
/** 전환 시간(ms) — 계산된 transition-duration 가운데 가장 긴 것. 모션 줄이기(base.css 0.01ms · variant의 none)면 0 */
const motionMs = (el) => {
    const ms = Math.max(...getComputedStyle(el)
        .transitionDuration.split(",")
        .map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000)));
    return ms >= 1 ? ms : 0;
};
/**
 * card · divided의 한 항목 — details/summary(자바스크립트 없이 열림). 펼친 안(.kui-faq-panel)에 전환이 있으면(동작 줄이기가 아닐 때) 누를 때
 * 높이를 측정해 0 ↔ 내용 높이로 옮긴다: 열 때는 바로 open을 켜고 높이 0에서, 접을 때는 모션이 끝난 뒤 open을 끈다(그동안 data-closing —
 * 꺾쇠가 함께 돈다). 움직이는 동안만 펼친 안을 자른다(data-moving — 다 펼치면 안의 포커스 링이 잘리지 않게)
 */
function FoldDetails({ rest, isOpen, isDisabled, onToggle, head, children, }) {
    const det = useRef(null);
    const panel = useRef(null);
    const run = useRef(0);
    const move = (open) => {
        const d = det.current;
        const p = panel.current;
        if (!d || !p)
            return false;
        const ms = motionMs(p);
        if (!ms)
            return false;
        const n = ++run.current;
        const from = d.open ? p.getBoundingClientRect().height : 0;
        if (open) {
            delete d.dataset.closing;
            d.open = true;
        }
        else
            d.dataset.closing = "";
        p.dataset.moving = "";
        // 처음 값은 전환 없이 놓는다 — 투명도 1 → 0을 전환으로 놓으면 곧 0 → 1로 돌아가 「되돌림」으로 계산해 모션이 지워진다(세 엔진에서 잼)
        const fromOpacity = open && from === 0 ? "0" : getComputedStyle(p).opacity;
        p.style.transition = "none";
        p.style.height = `${from}px`;
        p.style.opacity = fromOpacity;
        void p.offsetHeight;
        p.style.transition = "";
        // 안(.kui-faq-body)의 높이 — 펼친 안의 높이와 따로 정해진다
        const to = open
            ? (p.firstElementChild?.getBoundingClientRect().height ?? 0)
            : 0;
        p.style.height = `${to}px`;
        p.style.opacity = open ? "1" : "0";
        const done = () => {
            if (n !== run.current)
                return;
            p.removeEventListener("transitionend", onEnd);
            clearTimeout(timer);
            if (!open) {
                d.open = false;
                delete d.dataset.closing;
            }
            // 남긴 값은 전환 없이 제거한다 — 접힌 안의 투명도 0 → 1이 전환으로 남아 파이어폭스에서 멈춘 채 남았다(잼)
            p.style.transition = "none";
            p.style.height = "";
            p.style.opacity = "";
            void getComputedStyle(p).opacity;
            p.removeAttribute("style");
            delete p.dataset.moving;
        };
        const onEnd = (e) => {
            if (e.target === p && e.propertyName === "height")
                done();
        };
        p.addEventListener("transitionend", onEnd);
        // transitionend가 오지 않는 때(높이가 그대로 · 탭이 숨음)도 끝낸다
        const timer = setTimeout(done, ms + 100);
        return true;
    };
    return (_jsx("li", { ...domProps(rest), className: "kui-faq-item", children: _jsxs("details", { ref: det, open: isOpen, "data-disabled": isDisabled || undefined, onToggle: (e) => onToggle(e.currentTarget.open), children: [_jsxs("summary", { "aria-disabled": isDisabled || undefined, onClick: (e) => {
                        if (isDisabled) {
                            e.preventDefault();
                            return;
                        }
                        const d = det.current;
                        // 접는 중에 다시 누르면 펼침으로 돌린다
                        const open = !d?.open || d.dataset.closing !== undefined;
                        if (move(open))
                            e.preventDefault();
                    }, children: [head, _jsx(ChevronDown, { className: "kui-fold-chevron", "aria-hidden": "true" })] }), _jsx("div", { ref: panel, className: "kui-faq-panel", children: _jsx("div", { className: "kui-faq-body", children: children }) })] }) }));
}
/** 두 줄 헤더 하나 */
export function Disclosure({ title, subtitle, headingLevel = 3, isExpanded, defaultExpanded = false, onExpandedChange, isDisabled, collapseBelow, children, ...rest }) {
    const root = useRef(null);
    const [inner, setInner] = useState(defaultExpanded);
    // 좁은 너비에서만 접는 영역 — 하이드레이션 전에는 펼친 채(서버 · 자바스크립트 꺼짐), 하이드레이션 후 너비를 측정해 정한다
    const [wide, setWide] = useState(null);
    const [userOpen, setUserOpen] = useState(null);
    useEffect(() => {
        const el = root.current;
        if (!collapseBelow || !el)
            return;
        const measure = () => setWide(el.clientWidth >= collapseBelow);
        measure();
        return observeSize(el, measure);
    }, [collapseBelow]);
    const expanded = collapseBelow
        ? wide === null || wide
            ? true
            : (isExpanded ?? userOpen ?? defaultExpanded)
        : (isExpanded ?? inner);
    const change = (v) => {
        if (collapseBelow)
            setUserOpen(v);
        else if (isExpanded === undefined)
            setInner(v);
        onExpandedChange?.(v);
    };
    return (_jsx("div", { ref: root, className: "kui-fold-box", "data-collapse": collapseBelow, "data-wide": collapseBelow && wide ? "" : undefined, "data-attached": !collapseBelow || wide !== null ? "" : undefined, children: _jsxs(HeroDisclosure, { ...domProps(rest, "disclosure"), className: "kui-fold-item kui-fold-one", isExpanded: expanded, onExpandedChange: change, isDisabled: isDisabled, children: [_jsx(HeroDisclosure.Heading, { level: headingLevel, className: "kui-fold-heading", children: _jsxs(HeroDisclosure.Trigger, { className: "kui-fold-trigger", children: [_jsxs("span", { className: "kui-fold-head", children: [_jsx("span", { className: "kui-fold-title", children: title }), subtitle && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-fold-sub", children: subtitle })] }))] }), _jsx(HeroDisclosure.Indicator, { className: "kui-fold-chevron" })] }) }), _jsx(HeroDisclosure.Content, { className: "kui-fold-panel", children: _jsx(HeroDisclosure.Body, { className: "kui-fold-body", children: children }) })] }) }));
}
/** 접되 최신 공지 하나를 보이는 접기 */
export function LatestFold({ title, headingLevel = 3, latest, items, more, ...rest }) {
    const copy = useCopy();
    const [open, setOpen] = useState(false);
    const titleId = useId();
    const Heading = `h${headingLevel}`;
    // 목록에 최신이 들어 있으면 뺀다 · 0개면 최신 한 항목만(05 40-9)
    const rows = items.filter((i) => i.href !== latest.href);
    const head = (_jsxs("div", { className: "kui-latest-head", children: [_jsx(Heading, { id: titleId, className: "kui-latest-title", children: title }), _jsx(AppLink, { href: latest.href, className: "kui-latest-link", children: latest.title }), rows.length > 0 && (_jsxs(HeroDisclosure.Trigger, { className: "kui-latest-toggle", "aria-label": open
                    ? copy.disclosure.collapseLabel(title)
                    : copy.disclosure.expandLabel(title), "data-print-hide": "", children: [_jsx(StableLabel, { labels: [copy.disclosure.expand, copy.disclosure.collapse], children: open ? copy.disclosure.collapse : copy.disclosure.expand }), _jsx(HeroDisclosure.Indicator, { className: "kui-fold-chevron" })] }))] }));
    // 바깥 상자가 부모 너비를 측정하는 컨테이너(패널의 여백을 빼지 않고 부모 560을 본다)
    return (_jsx("div", { className: "kui-latest-box", children: _jsx("section", { ...domProps(rest, "latest-fold"), className: "kui-latest", "aria-labelledby": titleId, children: _jsxs(HeroDisclosure, { className: "kui-latest-fold", isExpanded: open, onExpandedChange: setOpen, children: [head, rows.length > 0 && (_jsx(HeroDisclosure.Content, { className: "kui-fold-panel", children: _jsxs(HeroDisclosure.Body, { className: "kui-latest-body", children: [_jsx("ul", { className: "kui-latest-list", children: rows.map((r) => (_jsx("li", { children: _jsxs(AppLink, { href: r.href, className: "kui-latest-row", children: [_jsxs("span", { className: "kui-latest-name", children: [r.mark, _jsx("span", { className: "kui-latest-text", children: r.title })] }), _jsx("span", { className: "kui-latest-date", children: r.date })] }) }, r.href))) }), more && (_jsxs(AppLink, { href: more.href, className: "kui-latest-more", children: [more.label, _jsx(ArrowRight, { "aria-hidden": "true" })] }))] }) }))] }) }) }));
}
