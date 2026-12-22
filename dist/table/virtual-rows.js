"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 39 DataTable 창 그리기(virtualize) — 보이는 행 + 위아래 여유(overscan) + 포커스 행만 그리고, 사이는 aria-hidden 자리 행(표 tr · 목록 li)이 높이만 채운다.
// 행 요소는 그대로 tr · li — react-aria-components의 Virtualizer는 isVirtualized로 모든 요소를 div로 바꿔서(Table.mjs TableElementType 등) 쓰지 않는다.
// 컬렉션은 전체 행 그대로라 화살표 · Ctrl+Home/End · Page Up/Down이 창 밖 행으로 넘어가고, 포커스 행이 그려지면 react-aria가 포커스 · 스크롤한다.
//
// react-aria-components 내부 계약에 기대는 곳 — 판을 올려 깨지면 tests/parts/data-table.mjs 「창 그리기」 테스트가 잡는다:
//  ① CollectionRendererContext(공개)의 CollectionBranch가 표 본문(parent.type === "tablebody")의 행을 그린다 — Table.mjs TableBody.
//     머리 행 · 셀은 기본 렌더러(DefaultCollectionRenderer.CollectionBranch)에 넘긴다
//  ② 같은 컨텍스트의 layoutDelegate를 TableInner가 useTable → GridKeyboardDelegate에 넘겨 Page Up/Down이 쓴다(getItemRect · getVisibleRect · getContentSize)
//  ③ isVirtualized가 false면 useTable · useTableRow가 aria-rowcount · aria-rowindex를 달지 않는다 → 그린 뒤 요소에 직접 단다
//  ④ 행 요소의 data-key = 행 키(getItemElement) — useSelectableItem이 그려진 포커스 행에 포커스, useSelectableCollection이 스크롤한다
import { cloneElement, Component, createContext, useContext, useEffect, useLayoutEffect, useMemo, useSyncExternalStore, } from "react";
import { CollectionRendererContext, DefaultCollectionRenderer, TableStateContext, } from "react-aria-components";
import { observeSize } from "../core/observe-size.js";
/** 앞뒤 여유 행 수 기본 — AG Grid rowBuffer 기본값(10) */
export const OVERSCAN = 10;
/** 자리 행(높이만 채움) — 보조 기술 · 포커스에서 빠진다 */
const SPACER = "kui-table-spacer";
/** 창 계산에서 그리는 행 — 표의 tr · 목록의 li 모두 data-row-id */
const ITEM = ":scope > [data-row-id]";
/** 스크롤 조상 — 세로로 넘칠 수 있는 것(overflow-y auto · scroll · overlay)과 잘라 내는 것(hidden · clip)은 보이는 칸을 좁힌다 */
function clipAncestors(el) {
    const out = [];
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const o = getComputedStyle(p).overflowY;
        if (o !== "visible")
            out.push(p);
    }
    return out;
}
/** 창 하나(표 본문 · 목록) — 행 높이 · 보이는 칸 · 그릴 구간. 바깥 저장소(useSyncExternalStore)로 그린다 */
export class RowWindow {
    overscan = OVERSCAN;
    /** 모든 행을 그린다 — 서버 · 하이드레이션(자바스크립트 없이도 다 보이고 하이드레이션이 맞는다) · 인쇄. 그리는 쪽(DataTableView)이 그림마다 정한다.
     *  이 값이 바뀌는 그림은 tbody를 떼어 놓고 행을 넣고 뺀다(Detach) */
    whole = true;
    /** 그림마다 정한다 — 훅이 돌려준 값의 속성에 바로 대입하지 않는다(react-hooks/immutability) */
    setMode(whole, overscan) {
        this.whole = whole;
        this.overscan = overscan;
    }
    /** 그릴 행 키(전체 순서) */
    keys = [];
    at = new Map();
    heights = new Map();
    measured = { sum: 0, n: 0 };
    tops = [0];
    dirty = true;
    token = 0;
    /** 보이는 칸(요소 위 기준 px) */
    vis = { top: 0, bottom: 0 };
    start = 0;
    end = 0;
    /** 늘 그리는 행 — DOM 포커스가 마지막으로 있던 행 · Tab으로 넘어갈 다음 행 */
    focusKey = null;
    pinKey = null;
    el = null;
    version = 0;
    subs = new Set();
    off = null;
    frame = 0;
    /** 스크롤 조상(가까운 것부터) */
    scrollers = [];
    /** 창을 옮기기 직전의 스크롤 위치 — 옮긴 그림 뒤 되돌린다(restore) */
    hold = null;
    /** 마지막으로 포커스가 있던 요소 — 본문을 통째로 바꾼 뒤 같은 행의 같은 요소로 되돌린다(refocus) */
    lastFocus = null;
    subscribe = (f) => {
        this.subs.add(f);
        return () => this.subs.delete(f);
    };
    snapshot = () => this.version;
    emit() {
        this.version++;
        for (const f of this.subs)
            f();
    }
    /** 그릴 때마다 — 키 순서가 바뀌면(정렬 · 거름) 위치를 다시 */
    setKeys(keys) {
        if (keys.length === this.keys.length &&
            keys.every((k, i) => k === this.keys[i]))
            return;
        this.keys = keys;
        this.at = new Map(keys.map((k, i) => [k, i]));
        this.dirty = true;
    }
    indexOf(key) {
        return this.at.get(key);
    }
    get size() {
        return this.keys.length;
    }
    /** 측정 전 추정 높이 — 잰 행이 있으면 그 평균, 없으면 밀도 토큰(--kui-row-h) */
    estimate() {
        if (this.measured.n)
            return this.measured.sum / this.measured.n;
        return this.token || 44;
    }
    layout() {
        if (!this.dirty)
            return;
        const est = this.estimate();
        const tops = new Array(this.keys.length + 1);
        tops[0] = 0;
        for (let i = 0; i < this.keys.length; i++)
            tops[i + 1] = tops[i] + (this.heights.get(this.keys[i]) ?? est);
        this.tops = tops;
        this.dirty = false;
    }
    top(i) {
        this.layout();
        return this.tops[Math.max(0, Math.min(i, this.keys.length))];
    }
    height(i) {
        return this.top(i + 1) - this.top(i);
    }
    total() {
        return this.top(this.keys.length);
    }
    /** y(요소 위 기준)를 덮는 행 — 이분 탐색 */
    indexAt(y) {
        this.layout();
        let lo = 0;
        let hi = this.keys.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (this.tops[mid + 1] <= y)
                lo = mid + 1;
            else
                hi = mid;
        }
        return Math.min(lo, Math.max(0, this.keys.length - 1));
    }
    computeRange() {
        const n = this.keys.length;
        if (!n)
            return [0, 0];
        const a = this.indexAt(Math.max(0, this.vis.top));
        const b = this.indexAt(Math.max(0, this.vis.bottom - 1));
        return [
            Math.max(0, a - this.overscan),
            Math.min(n, b + 1 + this.overscan),
        ];
    }
    /** 그릴 행 번호(오름차순) — 구간 + 늘 그리는 행. whole이면 모두 · 하이드레이션 전이면 맨 앞 구간(붙은 뒤 재서 옮김) */
    indices() {
        const n = this.keys.length;
        if (this.whole)
            return Array.from({ length: n }, (_, i) => i);
        const [s, e] = this.computeRange();
        this.start = s;
        this.end = e;
        const out = [];
        for (let i = s; i < e; i++)
            out.push(i);
        for (const k of [this.focusKey, this.pinKey]) {
            const i = k == null ? undefined : this.at.get(k);
            if (i !== undefined && (i < s || i >= e))
                out.push(i);
        }
        return out.sort((x, y) => x - y);
    }
    /** 보이는 칸 다시 재기 — 구간이 바뀌면 다시 그림 */
    readVisible() {
        const el = this.el;
        if (!el)
            return;
        const r = el.getBoundingClientRect();
        let top = 0;
        let bottom = window.innerHeight || document.documentElement.clientHeight;
        for (const a of clipAncestors(el)) {
            const c = a.getBoundingClientRect();
            top = Math.max(top, c.top);
            bottom = Math.min(bottom, c.bottom);
        }
        this.vis = { top: top - r.top, bottom: Math.max(top, bottom) - r.top };
    }
    visibleRect() {
        this.readVisible();
        return {
            x: 0,
            y: Math.max(0, this.vis.top),
            width: this.el?.clientWidth ?? 0,
            height: Math.max(0, this.vis.bottom - Math.max(0, this.vis.top)),
        };
    }
    /** 스크롤 · 크기 바뀜 — 다음 그림에서 한 번 */
    schedule = () => {
        if (this.frame)
            return;
        this.frame = requestAnimationFrame(() => {
            this.frame = 0;
            this.refresh();
        });
    };
    refresh() {
        // 본문을 통째로 바꾼 그림에서는 옛 tbody가 떨어져 있다 — 새 것은 DataTableView가 곧 붙인다(attach)
        if (!this.el?.isConnected || this.whole)
            return;
        this.measure();
        this.readVisible();
        const [s, e] = this.computeRange();
        if (s !== this.start || e !== this.end)
            this.move();
    }
    /** 창을 옮긴다 — 보이는 첫 행의 자리를 쥐고 다시 그린다(keep · restore) */
    move() {
        this.keep();
        this.emit();
    }
    /** 보이는 첫 행과 그 화면 위치를 쥔다 — 다음 그림 뒤(restore) 그 행이 같은 자리에 오게 한다(행 기준 스크롤 고정 — 브라우저의 overflow-anchor와 같은 뜻).
     *  측정으로 위 자리 행 높이가 바뀌어도 보던 행이 그대로 있다. 웹킷은 옛 행 · 자리 행을 지우는 그림 중에 칸 스크롤을 줄어든 높이로
     *  잘라 맨 위로 되돌렸다(측정 — 칸 스크롤 3000 → 0 · 크로미움은 그대로) — 이것도 같은 방법으로 되돌린다. 행이 없으면 스크롤 위치 숫자로 */
    keep() {
        const pos = [
            [null, window.scrollY],
            ...this.scrollers.map((a) => [a, a.scrollTop]),
        ];
        let anchor = null;
        const el = this.el;
        if (el?.isConnected) {
            this.readVisible();
            const top = el.getBoundingClientRect().top + Math.max(0, this.vis.top);
            for (const row of el.querySelectorAll(ITEM)) {
                const r = row.getBoundingClientRect();
                if (r.bottom > top + 0.5 && row.dataset.rowId) {
                    anchor = { key: row.dataset.rowId, y: r.top };
                    break;
                }
            }
        }
        this.hold = { pos, anchor };
    }
    /** 창을 옮긴 그림 뒤(useLayoutEffect) — 쥔 행을 같은 자리로 */
    restore() {
        const h = this.hold;
        this.hold = null;
        if (!h)
            return;
        const el = this.el;
        const row = h.anchor && el?.isConnected
            ? el.querySelector(`:scope > [data-row-id="${CSS.escape(h.anchor.key)}"]`)
            : null;
        if (row && h.anchor) {
            this.scrollBy(row.getBoundingClientRect().top - h.anchor.y);
            return;
        }
        for (const [a, y] of h.pos) {
            const now = a ? a.scrollTop : window.scrollY;
            if (Math.abs(now - y) < 1)
                continue;
            if (a)
                a.scrollTop = y;
            else
                window.scrollTo(window.scrollX, y);
        }
    }
    /** 가장 가까운 세로 스크롤 조상(넘치는 것) — 없으면 문서 */
    scroller() {
        for (const a of this.scrollers) {
            const o = getComputedStyle(a).overflowY;
            if ((o === "auto" || o === "scroll") &&
                a.scrollHeight > a.clientHeight + 1)
                return a;
        }
        return null;
    }
    scrollBy(d) {
        if (Math.abs(d) < 1)
            return;
        const a = this.scroller();
        if (a)
            a.scrollTop += d;
        else
            window.scrollBy(0, d);
    }
    /** 그린 행의 높이를 잰다 — 줄바꿈으로 행마다 다르다 */
    measure() {
        const el = this.el;
        if (!el)
            return;
        if (!this.token) {
            const t = parseFloat(getComputedStyle(el).getPropertyValue("--kui-row-h"));
            if (t > 0)
                this.token = t;
        }
        for (const row of el.querySelectorAll(ITEM)) {
            const k = row.dataset.rowId;
            if (!k || !this.at.has(k))
                continue;
            const h = row.getBoundingClientRect().height;
            if (!h)
                continue;
            const old = this.heights.get(k);
            if (old !== undefined && Math.abs(old - h) < 0.5)
                continue;
            if (old === undefined) {
                this.measured.sum += h;
                this.measured.n++;
            }
            else
                this.measured.sum += h - old;
            this.heights.set(k, h);
            this.dirty = true;
        }
    }
    /** 요소(tbody · ul)에 붙인다 — 스크롤 조상 · 창 크기 · 요소 크기를 본다 */
    attach(el) {
        el = el ?? null;
        if (el === this.el)
            return;
        this.detach();
        if (!el)
            return;
        this.el = el;
        this.scrollers = clipAncestors(el);
        const targets = [window, ...this.scrollers];
        for (const t of targets)
            t.addEventListener("scroll", this.schedule, { passive: true });
        window.addEventListener("resize", this.schedule);
        for (const ev of ["wheel", "touchstart", "pointerdown"])
            window.addEventListener(ev, this.stopNav, {
                passive: true,
                capture: true,
            });
        const stop = observeSize(el, this.schedule);
        // 포커스가 들어온 행은 창 밖으로 스크롤해도 그린다(메뉴 Esc 되돌림 · 포커스 유지)
        const onFocus = (e) => {
            const row = e.target.closest?.("[data-row-id]");
            const k = row?.parentElement === el ? row.dataset.rowId : null;
            if (k && k !== this.focusKey) {
                this.focusKey = k;
                this.pinKey = null;
            }
            if (k && row)
                this.lastFocus = {
                    el: e.target,
                    key: k,
                    at: e.target === row
                        ? -1
                        : [...row.querySelectorAll("*")].indexOf(e.target),
                };
        };
        el.addEventListener("focusin", onFocus);
        this.stamp();
        this.off = () => {
            for (const t of targets)
                t.removeEventListener("scroll", this.schedule);
            window.removeEventListener("resize", this.schedule);
            for (const ev of ["wheel", "touchstart", "pointerdown"])
                window.removeEventListener(ev, this.stopNav, { capture: true });
            el.removeEventListener("focusin", onFocus);
            stop();
        };
        this.measure();
        this.readVisible();
        this.move();
    }
    detach() {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        this.off?.();
        this.off = null;
        this.el = null;
        this.scrollers = [];
        this.hold = null;
    }
    /** 행 수를 달까(불러오는 중 스켈레톤이면 아니다) */
    counted = false;
    setCounted(v) {
        this.counted = v;
    }
    /** ③ 행 수 · 행 번호 — 머리 1 · 본문 i + 2. 그린 뒤 매번(창이 바뀌면 행 요소가 바뀐다) · 붙인 그 자리에서도(하이드레이션 그림은 하이드레이션 전이라 다음 그림을 기다리지 않는다) */
    stamp() {
        const el = this.el;
        const table = el?.isConnected ? el.closest("table") : null;
        if (!el || !table)
            return;
        if (this.counted)
            table.setAttribute("aria-rowcount", String(this.size + 1));
        else
            table.removeAttribute("aria-rowcount");
        for (const tr of table.querySelectorAll(":scope > thead > tr"))
            tr.setAttribute("aria-rowindex", "1");
        for (const tr of el.querySelectorAll(ITEM)) {
            const i = this.at.get(tr.dataset.rowId ?? "");
            if (i !== undefined)
                tr.setAttribute("aria-rowindex", String(i + 2));
        }
    }
    /** 표의 바깥 요소 — tbody를 떼어 놓을 때 찾는다(하이드레이션 전 · 하이드레이션 그림에도) */
    host = null;
    setHost(el) {
        this.host = el;
    }
    /** 떼어 놓을 tbody */
    body() {
        return (this.el ??
            this.host?.querySelector(".kui-table-body") ??
            null);
    }
    /** tbody를 떼었다 붙임 — 그 안 포커스는 떼는 순간 문서 몸으로 간다 */
    detached = false;
    markDetached() {
        this.detached = true;
    }
    /** tbody를 떼었다 붙인 뒤 — 떼는 순간 잃은 포커스를 같은 요소(없어졌으면 같은 행의 같은 자리)로. 그사이 다른 곳으로 간 포커스는 둔다 */
    refocus() {
        const f = this.lastFocus;
        const el = this.el;
        const was = this.detached;
        this.detached = false;
        if (!was || !f || !el)
            return;
        const a = document.activeElement;
        if (a && a !== document.body)
            return;
        let t = f.el.isConnected ? f.el : null;
        if (!t) {
            const row = el.querySelector(`:scope > [data-row-id="${CSS.escape(f.key)}"]`);
            t = row && (f.at < 0 ? row : (row.querySelectorAll("*")[f.at] ?? row));
        }
        ;
        t?.focus?.({ preventScroll: true });
    }
    /** Tab이 그린 끝 행을 넘어갈 때 — 다음 행을 미리 그린다(목록) */
    pin(key) {
        if (key === this.pinKey)
            return;
        this.pinKey = key;
        this.emit();
    }
    keyAt(i) {
        return this.keys[i];
    }
    /** 키보드로 포커스를 옮긴 때(화살표 · Home/End · Page) — 그 뒤 잠깐은 그림마다 포커스 행이 다 보이게(ensure).
     *  창을 옮기고 높이를 재는 그림이 react-aria의 스크롤 뒤에 이어져 행이 칸 끝에 걸칠 수 있다. 휠 · 누름이 오면 그친다 */
    navAt = 0;
    markNav() {
        this.navAt = performance.now();
    }
    navigating() {
        return this.navAt > 0 && performance.now() - this.navAt < 1000;
    }
    stopNav = () => {
        this.navAt = 0;
    };
    /** 행이 다 보이게 — 가장 가까운 세로 스크롤 조상(없으면 문서)을 모자란 만큼만 굴린다(block nearest).
     *  react-aria도 포커스 행으로 스크롤하지만(useSelectableCollection) 웹킷에서 tr의 scrollIntoView가 칸 끝에 행을 몇 px 남겼다(측정) — 그 뒤에 한 번 더 */
    ensure(key) {
        const el = this.el;
        if (!el || key == null)
            return;
        const row = el.querySelector(`:scope > [data-row-id="${CSS.escape(key)}"]`);
        if (!row)
            return;
        const r = row.getBoundingClientRect();
        let top = 0;
        let bottom = window.innerHeight || document.documentElement.clientHeight;
        for (const a of this.scrollers) {
            const c = a.getBoundingClientRect();
            top = Math.max(top, c.top);
            bottom = Math.min(bottom, c.bottom);
        }
        // 머리 행이 칸 위에 붙어 있으면(sticky) 그 아래부터 — 지금은 머리가 붙지 않아 0
        this.scrollBy(r.top < top ? r.top - top : r.bottom > bottom ? r.bottom - bottom : 0);
    }
    /** 키(행 · 셀) → 행 키 — 표 본문이 그릴 때 컬렉션으로 채운다(follow) */
    rowOf = (key) => String(key);
    /** 표 본문이 그릴 때마다 — 키 → 행 키를 컬렉션으로 · react-aria가 아는 포커스 행을 늘 그리는 행으로 */
    follow(rowOf, focusedKey) {
        this.rowOf = rowOf;
        const row = focusedKey == null ? null : rowOf(focusedKey);
        if (row && row !== this.focusKey && this.at.has(row))
            this.focusKey = row;
    }
    /** 행 노드마다 그린 요소 — 같은 노드면 같은 요소(창이 옮겨도 다시 그리지 않음) */
    drawn = new WeakMap();
    rowElement(node, draw) {
        let el = this.drawn.get(node);
        if (!el) {
            el = draw();
            this.drawn.set(node, el);
        }
        return el;
    }
}
/** 표 · 목록이 함께 쓰는 — 바깥 저장소 구독 */
export const useRowWindow = (w) => useSyncExternalStore(w.subscribe, w.snapshot, w.snapshot);
/** 자리 행 사이를 채운 목록 — 행 번호 i마다 draw(i), 빈 구간은 spacer(높이) */
export function windowed(w, draw, spacer) {
    const idx = w.indices();
    const out = [];
    let prev = 0;
    let mid = 0;
    // 자리 행의 키는 자리(위 · 사이 · 아래)로 — 창이 옮겨도 같은 요소의 높이만 바뀐다(지우고 새로 넣지 않음)
    for (const i of idx) {
        if (i > prev)
            out.push(spacer(prev === 0 ? "top" : `mid-${mid++}`, w.top(i) - w.top(prev)));
        out.push(draw(i));
        prev = i + 1;
    }
    if (prev < w.size)
        out.push(spacer("bottom", w.total() - w.top(prev)));
    return out;
}
/**
 * 모든 행 ↔ 창이 바뀌는 그림(하이드레이션 뒤 · 인쇄 앞뒤) — React가 DOM을 고치기 전에 tbody를 표에서 떼어 놓고, 행을 다 넣고 뺀 뒤 제자리에 붙인다.
 * 웹킷은 셀이 많은 문서에서 붙어 있는 tr을 하나 넣고 뺄 때마다 30–40ms가 들었다(HeroUI 범위 달력의 `td:has(+ …)` 규칙 무효화 —
 * 규칙 여섯을 지우면 300행 11.4초 → 32ms · tbody 통째로 빼기 140ms · 측정). 1,000행을 한 행씩 지우면 30초가 넘었다.
 * 떼어 둔 사이에는 레이아웃을 읽지 않는다 — 스크롤 위치는 쥐었다가(keep) 그린 뒤 되돌린다(restore)
 */
class Detach extends Component {
    getSnapshotBeforeUpdate(prev) {
        if (prev.whole === this.props.whole)
            return null;
        const tb = this.props.win.body();
        const parent = tb?.parentNode;
        if (!tb || !parent)
            return null;
        this.props.win.keep();
        const next = tb.nextSibling;
        parent.removeChild(tb);
        return { tb, parent, next };
    }
    componentDidUpdate(_p, _s, snap) {
        if (!snap)
            return;
        snap.parent.insertBefore(snap.tb, snap.next);
        this.props.win.markDetached();
    }
    render() {
        return this.props.children;
    }
}
const VirtualContext = createContext(null);
/** 표 본문 창 — 머리 행 · 셀은 기본 렌더러 그대로 */
function Branch(props) {
    const ctx = useContext(VirtualContext);
    if (!ctx || props.parent?.type !== "tablebody" || props.renderDropIndicator)
        return _jsx(DefaultCollectionRenderer.CollectionBranch, { ...props });
    return _jsx(BodyRows, { ...props, win: ctx.win, counted: ctx.counted });
}
function BodyRows({ collection, parent, win, counted, }) {
    useRowWindow(win);
    const state = useContext(TableStateContext);
    const nodes = useMemo(() => [...collection.getChildren(parent.key)].filter((n) => n.type === "item"), [collection, parent]);
    // 키 순서는 그릴 때마다 — 정렬이 바뀌면 같은 그림 안에서 위치가 맞아야 한다
    win.setKeys(nodes.map((n) => String(n.key)));
    // react-aria가 아는 포커스(화살표 · Page · Home/End로 옮긴 곳) — 이 행을 그려야 react-aria가 포커스 · 스크롤한다(④)
    win.follow((key) => {
        const node = collection.getItem(key);
        if (node?.type === "item")
            return String(node.key);
        return node?.parentKey != null && node.type === "cell"
            ? String(node.parentKey)
            : null;
    }, state?.selectionManager.focusedKey);
    // 표 컬렉션의 열 수(TableCollection.columnCount) — 자리 행 칸이 모든 열을 덮는다
    const columns = collection.columnCount ?? 1;
    const rows = windowed(win, (i) => {
        const node = nodes[i];
        return win.rowElement(node, () => cloneElement(node.render(node), { key: node.key }));
    }, (key, height) => (_jsx("tr", { className: SPACER, "aria-hidden": "true", children: _jsx("td", { colSpan: columns, style: { height } }) }, key)));
    // ③ 행 수 · 행 번호 — 머리 1 · 본문 i + 2. 그린 뒤 매번(창이 바뀌면 행 요소가 바뀐다) · 높이를 재서 다음 창
    win.setCounted(counted);
    useLayoutEffect(() => {
        if (!win.el?.isConnected)
            return;
        win.stamp();
        win.restore();
        win.refresh();
        if (win.navigating())
            win.ensure(win.focusKey);
    });
    // 키보드로 옮긴 포커스 행 — react-aria의 스크롤(다음 그림의 requestAnimationFrame) 뒤 그림에서 다 보이게
    useEffect(() => {
        if (!win.navigating())
            return;
        let b = 0;
        const a = requestAnimationFrame(() => {
            b = requestAnimationFrame(() => win.ensure(win.focusKey));
        });
        return () => {
            cancelAnimationFrame(a);
            cancelAnimationFrame(b);
        };
    });
    return (_jsx(Detach, { whole: win.whole, win: win, children: rows }));
}
/** 표의 창 렌더러 — 표마다 하나(layoutDelegate가 그 표의 창을 본다) */
export function VirtualRows({ win, counted, children, }) {
    const renderer = useMemo(() => ({
        isVirtualized: false,
        CollectionRoot: DefaultCollectionRenderer.CollectionRoot,
        CollectionBranch: Branch,
        layoutDelegate: {
            getItemRect(key) {
                // 행 키 · 셀 키(→ 그 행) — 본문 밖(머리 셀)은 DOM 위치(본문 위 기준)
                const i = win.indexOf(win.rowOf(key) ?? "");
                if (i !== undefined)
                    return {
                        x: 0,
                        y: win.top(i),
                        width: win.el?.clientWidth ?? 0,
                        height: win.height(i),
                    };
                const cell = win.el
                    ?.closest("table")
                    ?.querySelector(`[data-key="${CSS.escape(String(key))}"]`);
                if (!cell || !win.el)
                    return null;
                const a = cell.getBoundingClientRect();
                const b = win.el.getBoundingClientRect();
                return {
                    x: a.left - b.left,
                    y: a.top - b.top,
                    width: a.width,
                    height: a.height,
                };
            },
            getVisibleRect: () => win.visibleRect(),
            getContentSize: () => ({
                width: win.el?.clientWidth ?? 0,
                height: win.total(),
            }),
        },
    }), [win]);
    const ctx = useMemo(() => ({ win, counted }), [win, counted]);
    return (_jsx(VirtualContext.Provider, { value: ctx, children: _jsx(CollectionRendererContext.Provider, { value: renderer, children: children }) }));
}
