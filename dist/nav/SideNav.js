"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 81 옆 이동 막대 — 뼈대(명세 60의 81 · 05 60-4 · 60-5 · 60·70-2 · 3 · 9). 대런 어드민 그대로라 크기가 토큰이 아닌 고정 값이다
// - 펼침 256 · 접힘 56(판 안 좌우 8 + 메뉴 칸 40×40 정사각형 + 8 — W2 판정 2-4 · 3-2). 폭 전환 200ms는 바깥 aside만 움직이고 판은 고정 폭(글이 세로로 서지 않음). 움직임 줄이기면 전환 없음
// - 접히면 이름은 숨은 글, 풍선은 기다림 0(앞 풍선은 바로 치움 · Esc와 초점 이탈에 닫힘 · 터치에는 안 뜸 · aria-describedby로 잇지 않음)
// - 펼친 Branch는 지금 위치를 품으면 늘 열림(단추는 aria-disabled)
// - 접힌 Branch는 옆에 뜨는 하위 판(W2 판정 11 — WAI-ARIA APG 디스클로저 내비게이션 꼴): 단추(aria-expanded · aria-controls)에 올리거나
//   키보드 초점이 가거나 누르면 막대 오른쪽 8에 하위 판(묶음 이름 + 하위 링크). 판은 단추 바로 뒤 DOM(Tab 순서 그대로)이고 popover="manual"로
//   맨 위 층에 그린다(막대의 overflow에 잘리지 않음). 마우스가 아이콘에서 판으로 옮겨 가는 길에 다른 아이콘을 지나도 바뀌지 않게 —
//   판이 열린 동안 다른 묶음은 SWITCH_MS 머물러야 바뀌고, 아이콘 · 판을 떠나면 CLOSE_MS 뒤에 닫힌다(지연 — hover intent).
//   Enter · Space · → · ↓는 열고 첫 링크로, ↑는 끝 링크로, 판 안 ↑ ↓ Home End는 링크 사이, Esc · ←는 닫고 단추로. 판 밖을 누르거나
//   초점이 묶음 밖으로 나가면 닫힘. 하위 링크를 누르면 접힌 채 이동하고 판은 닫힌다(초점은 단추로)
// - 로고 줄 = 머리글 · 상단바와 같은 식 --c-h + --gut + --k(촘촘 60 — W2 판정 3-2) · 로고 그림(logo)은 펼침 · 접힘 모두, 이름(brand)은 접히면 숨은 글. 아래 자리의 사람(88 Person)은 접히면 얼굴만(이름 · 역할은 숨은 글)
// - 셸을 감싼 칸(Shell)이 wideFrom 아래면 막대 대신 메뉴 단추(SideNav.Trigger) + 왼쪽 서랍 288. 상단바 접기 단추는 SideNav.RailToggle
// - 막대 · 단추 · 접기 단추가 한 상태를 보게 SideNav.Root가 감싼다(Root 없이 쓰면 SideNav가 스스로 Root가 된다 — [만든 쪽])
// 원본: 어드민 shell/side-panel.tsx:71-341 · shell.tsx:32-68 · topbar.tsx:21-44 · mobile-menu.tsx:12-42 · rail.ts · user-menu.tsx:25-74,
//       견본 견본.jsx:79 · 179 · 되살림-B.jsx:134-171 · 251 · 부품.css:118-119 · 311-321
import { Disclosure } from "@heroui/react";
import { ChevronRight, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, } from "lucide-react";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { IconButton } from "../button/IconButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Drawer } from "../overlay/Drawer.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { useCurrent } from "./current.js";
const SideNavContext = createContext(null);
const hrefsOf = (groups) => groups.flatMap((g) => g.items.flatMap((i) => [i.href, ...(i.children ?? []).map((c) => c.href)]));
/** 뿌리 — 옆 막대 · 메뉴 단추 · 접기 단추가 한 상태를 나눈다. SideNav.Root와 같다(서버 컴포넌트에서는 이 이름으로 — D6) */
export function SideNavRoot({ children, ...props }) {
    const { isRail, defaultIsRail = false, onRailChange, current, items } = props;
    const [own, setOwn] = useState(defaultIsRail);
    // 열린 하위 판과 연 때의 지금 위치 — 지금 위치가 바뀌면(이동) 닫힌 것으로 본다
    const [fly, setFly] = useState(null);
    const panelId = useId();
    const now = useCurrent(hrefsOf(items), current);
    const rail = isRail ?? own;
    const openFly = (key) => setFly({ key, at: now });
    const closeFly = (key) => setFly((f) => (f?.key === key ? null : f));
    const value = {
        props,
        isRail: rail,
        setRail: (v) => {
            setFly(null);
            if (isRail === undefined)
                setOwn(v);
            onRailChange?.(v);
        },
        now,
        panelId,
        fly: rail && fly && fly.at === now ? fly.key : null,
        openFly,
        closeFly,
    };
    return (_jsx(SideNavContext.Provider, { value: value, children: children }));
}
/** 아래 자리(footer)가 놓인 판이 접혔는가 — 막대 판은 뿌리 상태, 서랍 판은 늘 펼침. 셸 틀 AdminFrame의 사용자 메뉴가 접힌 막대에서만 풍선을 단다(결정 161 G2-3) */
const FootRailContext = createContext(false);
/** 아래 자리 안에서 — 그 판이 접혔는가(판 밖이면 false). 패키지 안쪽 전용(진입점에서 내보내지 않음) */
export const useSideFootRail = () => useContext(FootRailContext);
/** Root 밖 — 운영에서는 빈 메뉴로 넘긴다(던지면 화면 전체가 오류 경계로 바뀜 — 결정 198 ④) */
const NO_ROOT = {
    props: { items: [] },
    isRail: false,
    setRail: () => { },
    now: null,
    panelId: "",
    fly: null,
    openFly: () => { },
    closeFly: () => { },
};
function useSideNav(what) {
    const ctx = useContext(SideNavContext);
    if (ctx)
        return ctx;
    if (process.env.NODE_ENV !== "production")
        throw new Error(`kriedombu-ui: ${what}는 SideNav.Root(SideNavRoot) 안에 둡니다`);
    return NO_ROOT;
}
/** 한 줄 — 접히면 그림만 + 숨은 이름 + 기다림 0 풍선 */
function ItemLink({ href, label, icon, current, isRail, }) {
    const link = (_jsxs(AppLink, { href: href, "aria-current": current, className: "kui-side-item", prefetch: false, children: [icon && (_jsx("span", { className: "kui-side-icon", "aria-hidden": "true", children: icon })), _jsx("span", { className: isRail ? "kui-sr-only" : "kui-side-label", children: label })] }));
    if (!isRail)
        return link;
    return (_jsx(Tooltip, { content: label, delay: 0, describes: false, placement: "end", offset: 8, children: link }));
}
/** 접힘 하위 판의 머무름(ms) — 판이 열린 동안 다른 묶음 아이콘에 이만큼 머물러야 바뀐다(아이콘 → 판 길에 지나는 아이콘) */
const SWITCH_MS = 200;
/** 아이콘 · 판을 떠난 뒤 닫히기까지(ms) — 아이콘과 판 사이 8을 건너는 동안 닫히지 않게 */
const CLOSE_MS = 300;
/** 판 안 링크 */
const linksIn = (el) => [
    ...(el?.querySelectorAll("a[href]") ?? []),
];
/** 접힌 Branch — 묶음 아이콘 단추 + 옆에 뜨는 하위 판(W2 판정 11) */
function RailBranch({ item, now }) {
    const { fly, openFly, closeFly } = useSideNav("SideNav");
    const key = item.href + item.label;
    const kids = item.children ?? [];
    const inside = kids.some((c) => c.href === now);
    const isOpen = fly === key;
    const flyId = useId();
    const headId = useId();
    const box = useRef(null);
    const btn = useRef(null);
    const panel = useRef(null);
    const timer = useRef(undefined);
    // 누름으로 연 판은 떠나도 열린 채(다시 누르거나 밖을 누르면 닫힘)
    const pinned = useRef(false);
    // 마우스가 아이콘이나 판 위에 있음
    const over = useRef(false);
    // 판에서 단추로 초점을 돌려줄 때는 초점으로 다시 열지 않는다
    const quiet = useRef(false);
    // 연 뒤 초점을 옮길 링크(첫 · 끝)
    const focusTo = useRef(null);
    const stop = () => clearTimeout(timer.current);
    const show = () => {
        stop();
        openFly(key);
    };
    const hide = () => {
        stop();
        pinned.current = false;
        closeFly(key);
    };
    const later = (fn, ms) => {
        stop();
        timer.current = setTimeout(fn, ms);
    };
    const inBox = (el) => el instanceof Node && Boolean(box.current?.contains(el));
    const backToButton = () => {
        quiet.current = true;
        btn.current?.focus();
        quiet.current = false;
    };
    // 판을 맨 위 층에 보이고 자리를 잡는다 — 막대 오른쪽 8 · 단추 위 4, 화면 아래를 넘지 않게
    useLayoutEffect(() => {
        const el = panel.current;
        if (!el || typeof el.showPopover !== "function")
            return;
        const shown = el.matches(":popover-open");
        if (!isOpen) {
            if (shown)
                el.hidePopover();
            return;
        }
        if (!shown)
            el.showPopover();
        const place = () => {
            const b = btn.current?.getBoundingClientRect();
            const side = btn.current
                ?.closest(".kui-side-nav")
                ?.getBoundingClientRect();
            if (!b || !side)
                return;
            const h = el.offsetHeight;
            const top = Math.max(8, Math.min(b.top - 4, document.documentElement.clientHeight - h - 8));
            el.style.left = `${side.right + 8}px`;
            el.style.top = `${top}px`;
        };
        place();
        if (focusTo.current) {
            const all = linksIn(el);
            (focusTo.current === "first" ? all[0] : all[all.length - 1])?.focus();
            focusTo.current = null;
        }
        window.addEventListener("scroll", place, true);
        window.addEventListener("resize", place);
        return () => {
            window.removeEventListener("scroll", place, true);
            window.removeEventListener("resize", place);
        };
    }, [isOpen]);
    // 판 밖을 누르면 닫힘
    useEffect(() => {
        if (!isOpen)
            return;
        const down = (e) => {
            const t = e.target;
            if (t instanceof Node && box.current?.contains(t))
                return;
            clearTimeout(timer.current);
            pinned.current = false;
            closeFly(key);
        };
        document.addEventListener("pointerdown", down, true);
        return () => document.removeEventListener("pointerdown", down, true);
    }, [isOpen, key, closeFly]);
    const enter = (e) => {
        if (e.pointerType === "touch")
            return;
        over.current = true;
        // 다른 묶음의 판이 열려 있으면 머물러야 바뀐다 — 아이콘에서 그 판으로 가는 길에 지나는 아이콘
        if (fly !== null && fly !== key)
            later(show, SWITCH_MS);
        else
            show();
    };
    const leave = (e) => {
        if (e.pointerType === "touch")
            return;
        over.current = false;
        if (!isOpen || pinned.current || inBox(document.activeElement))
            return stop();
        later(hide, CLOSE_MS);
    };
    const openWith = (to) => {
        if (isOpen) {
            const all = linksIn(panel.current);
            (to === "first" ? all[0] : all[all.length - 1])?.focus();
            return;
        }
        focusTo.current = to;
        show();
    };
    const onButtonKey = (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            openWith("first");
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            openWith("last");
        }
        else if (e.key === "Escape" && isOpen) {
            e.preventDefault();
            hide();
        }
    };
    const onPanelKey = (e) => {
        const all = linksIn(panel.current);
        const at = all.indexOf(document.activeElement);
        const go = (i) => {
            e.preventDefault();
            all[(i + all.length) % all.length]?.focus();
        };
        if (e.key === "ArrowDown")
            go(at + 1);
        else if (e.key === "ArrowUp")
            go(at < 0 ? all.length - 1 : at - 1);
        else if (e.key === "Home")
            go(0);
        else if (e.key === "End")
            go(all.length - 1);
        else if (e.key === "Escape" || e.key === "ArrowLeft") {
            e.preventDefault();
            hide();
            backToButton();
        }
    };
    return (_jsxs("div", { ref: box, className: "kui-side-fly-box", onBlur: (e) => {
            // 초점이 묶음(단추 · 판) 밖으로 나가면 닫힘 — 마우스가 위에 있거나 누름으로 고정했으면 그대로
            if (!inBox(e.relatedTarget) && !over.current && !pinned.current)
                hide();
        }, children: [_jsxs("button", { ref: btn, type: "button", className: "kui-side-item", "data-slot": "side-nav-fly-trigger", "aria-expanded": isOpen, "aria-controls": flyId, "aria-current": inside ? "true" : undefined, onPointerEnter: enter, onPointerLeave: leave, onFocus: (e) => {
                    if (!quiet.current && e.currentTarget.matches(":focus-visible"))
                        show();
                }, onKeyDown: onButtonKey, onClick: (e) => {
                    // 키보드(Enter · Space — detail 0)는 열고 첫 링크로, 마우스 · 터치는 판을 고정 · 풀기
                    if (e.detail === 0)
                        return openWith("first");
                    if (isOpen && pinned.current)
                        return hide();
                    pinned.current = true;
                    show();
                }, children: [_jsx("span", { className: "kui-side-icon", "aria-hidden": "true", children: item.icon }), _jsx("span", { className: "kui-sr-only", children: item.label })] }), _jsxs("div", { ref: panel, id: flyId, popover: "manual", role: "group", "aria-labelledby": headId, className: "kui-side-fly", "data-slot": "side-nav-fly", onPointerEnter: enter, onPointerLeave: leave, onKeyDown: onPanelKey, children: [_jsx("p", { id: headId, className: "kui-side-fly-head", children: item.label }), _jsx("ul", { className: "kui-side-fly-list", children: kids.map((c) => (_jsx("li", { children: _jsx(AppLink, { href: c.href, "aria-current": c.href === now ? "page" : undefined, className: "kui-side-fly-item", prefetch: false, onClick: () => {
                                    // 접힌 채 이동 — 판을 닫고 초점은 단추로(사라지는 판에 초점을 두지 않음)
                                    hide();
                                    backToButton();
                                }, children: c.label }) }, c.href + c.label))) })] })] }));
}
function Branch({ item, now, isRail, }) {
    const kids = item.children ?? [];
    const inside = kids.some((c) => c.href === now);
    const [open, setOpen] = useState(inside);
    if (isRail)
        return _jsx(RailBranch, { item: item, now: now });
    return (_jsxs(Disclosure, { "data-slot": "side-nav-branch", className: "kui-side-branch", isExpanded: open || inside, onExpandedChange: (v) => {
            if (!inside)
                setOpen(v);
        }, children: [_jsxs(Disclosure.Trigger, { className: "kui-side-item", "aria-current": inside ? "true" : undefined, children: [_jsx("span", { className: "kui-side-icon", "aria-hidden": "true", children: item.icon }), _jsx("span", { className: "kui-side-label", children: item.label }), _jsx(ChevronRight, { size: 16, "aria-hidden": "true", className: "kui-side-chevron" })] }), _jsx(Disclosure.Content, { className: "kui-side-sub", children: _jsx("ul", { className: "kui-side-list", "data-sub": "", children: kids.map((c) => (_jsx("li", { children: _jsx(ItemLink, { href: c.href, label: c.label, current: c.href === now ? "page" : undefined, isRail: false }) }, c.href + c.label))) }) })] }));
}
/** 판 — 로고 줄 · 주 메뉴 · 아래 자리. fill이면 서랍 폭을 채운다(늘 펼침) */
function Panel({ fill = false }) {
    const copy = useCopy();
    const { props, isRail: rail, now } = useSideNav("SideNav");
    const isRail = rail && !fill;
    const baseId = useId();
    return (_jsxs("div", { className: "kui-side-panel", "data-rail": isRail ? "" : undefined, "data-fill": fill ? "" : undefined, children: [(props.brand || props.logo) && (_jsxs("div", { className: "kui-side-brand", children: [props.logo && (_jsx("span", { className: "kui-side-logo", "aria-hidden": "true", children: props.logo })), props.brand && (_jsx("span", { className: isRail ? "kui-sr-only" : "kui-side-brand-name", children: props.brand }))] })), _jsx("nav", { "aria-label": props.label ?? copy.nav.main, className: "kui-side-scroll", children: props.items.map((g, gi) => (_jsxs("div", { className: "kui-side-group", children: [g.title && (_jsx("p", { id: `${baseId}-${gi}`, className: isRail ? "kui-sr-only" : "kui-side-group-title", children: g.title })), _jsx("ul", { className: "kui-side-list", "aria-labelledby": g.title ? `${baseId}-${gi}` : undefined, children: g.items.map((it) => (_jsx("li", { children: it.children?.length ? (_jsx(Branch, { item: it, now: now, isRail: isRail })) : (_jsx(ItemLink, { href: it.href, label: it.label, icon: it.icon, current: it.href === now ? "page" : undefined, isRail: isRail })) }, it.href + it.label))) })] }, gi))) }), props.footer && (_jsx("div", { className: "kui-side-foot", children: _jsx(FootRailContext.Provider, { value: isRail, children: props.footer }) }))] }));
}
function Aside(rest) {
    const { props, isRail, panelId } = useSideNav("SideNav");
    // 뿌리는 div — 안의 nav 「주 메뉴」가 랜드마크. aside(complementary)로 감싸면 이름 없는 보조 영역 안에 주 메뉴가 들어간다(결정 174 D2)
    return (_jsx("div", { ...domProps(rest, "side-nav"), id: panelId, "data-rail": isRail ? "" : undefined, "data-wide-from": props.wideFrom ?? 768, className: "kui-side-nav", children: _jsx(Panel, {}) }));
}
function SideNavBase(props) {
    const ctx = useContext(SideNavContext);
    const own = domProps(props);
    if (ctx && !props.items)
        return _jsx(Aside, { ...own });
    return (_jsx(SideNavRoot, { ...props, children: _jsx(Aside, { ...own }) }));
}
/** 좁은 폭의 메뉴 단추 — 왼쪽 서랍 288에 늘 펼친 판. 링크를 누르면 닫힌다. SideNav.Trigger와 같다 */
export function SideNavTrigger(rest) {
    const copy = useCopy();
    const { props } = useSideNav("SideNav.Trigger(SideNavTrigger)");
    return (_jsx("span", { ...domProps(rest, "side-nav-trigger"), "data-wide-from": props.wideFrom ?? 768, className: "kui-side-trigger", children: _jsx(Drawer, { placement: "left", size: "menu", title: copy.nav.dialog, closeLabel: copy.nav.close, trigger: _jsx(IconButton, { variant: "ghost", tooltip: false, label: copy.nav.open, icon: _jsx(MenuIcon, { size: 20 }) }), children: _jsx(Panel, { fill: true }) }) }));
}
/** 상단바 접기 · 펼치기 단추 — 넓은 폭에서만. SideNav.RailToggle과 같다 */
export function SideNavRailToggle(rest) {
    const copy = useCopy();
    const { props, isRail, setRail, panelId } = useSideNav("SideNav.RailToggle(SideNavRailToggle)");
    return (_jsx("span", { "data-slot": "side-nav-rail-toggle", "data-wide-from": props.wideFrom ?? 768, className: "kui-side-rail-toggle", children: _jsx(IconButton, { ...domProps(rest), variant: "ghost", label: isRail ? copy.nav.expand : copy.nav.collapse, icon: isRail ? _jsx(PanelLeftOpen, { size: 20 }) : _jsx(PanelLeftClose, { size: 20 }), "aria-expanded": !isRail, "aria-controls": panelId, onPress: () => setRail(!isRail) }) }));
}
// 점 붙은 이름(SideNav.Root)은 클라이언트 컴포넌트 안에서만 — "use client" 파일의 내보낸 값은 서버에서 참조 하나라
// 속성(.Root)이 없다. 서버 컴포넌트는 이름 내보내기(SideNavRoot · SideNavTrigger · SideNavRailToggle)로 부른다(D6 · check:exports)
export const SideNav = Object.assign(SideNavBase, {
    Root: SideNavRoot,
    Trigger: SideNavTrigger,
    RailToggle: SideNavRailToggle,
});
