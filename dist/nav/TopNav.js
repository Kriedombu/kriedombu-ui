"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 80 상단 내비게이션 바 — 뼈대(명세 60의 80 · 05 60·70-2 · 3 · 10). 셸은 프로젝트에 남는다: 붙는 헤더의 동작, 가로 메뉴 · 드로어 메뉴 · 수가 붙은
// 아이콘 링크까지만 주고 로고 · 메뉴 목록 · 계정 메뉴의 항목은 앱이 넣는다
// - StickyHeader: 64 넘게 내리면 얇아지고 8 안으로 올라와야 되돌아온다(같은 값이면 떨림). 높이 · 옆 여백 200ms, 동작 줄이기면 바로.
//   아래 1px separator 선은 내리기 전에도 늘
//   측정한 높이를 --kui-header-h(114)에 적고, 안에 포커스가 있는 동안 <html data-focus-in-header>(108).
//   얇아진 만큼(--kui-gut) 아래 바깥 여백을 같은 모션으로 더해 문서 흐름 안의 높이는 그대로 — 아래 내용이 밀리지 않아 브라우저 스크롤 고정이
//   scrollY를 고치지 않는다(nav.css 80)
// - NavLinks · NavDrawer: wideFrom(768 · 1024)부터 가로 메뉴, 그 아래는 메뉴 버튼 + 왼쪽 드로어(58). 너비는 셸을 감싼 컨테이너(Shell)로 측정한다
//   지금 위치는 굵은 글 + 아래 2px(가로) · 바탕 nav-active + 글 accent-soft-foreground + 시작 쪽 2px accent 밴드 + 굵은 글(드로어 — 81 사이드바와 같은 형태). 굵어져도 너비는 그대로(굵은 글을 같은 셀에 숨겨 너비를 잡음)
// - HeaderIconLink: 아이콘 + 겹친 수(70 CountBadge.Anchor) — 이름은 「장바구니 4개」. isWideOnly면 1024 아래에서 접힌다
// 원본: 웹 components/site/sticky-header.tsx:17-72 · site/site-nav.tsx:29-54 · 88-142 · 146-246 · presets/d-b3/shell.tsx:84-110 · 112-210 ·
//       app/globals.css:275-296 · 데모 데모.jsx:78 · 179 · 옵션.jsx:35 · 복원-B.jsx:36-72 · 245-248 · 컴포넌트.css:52 · 173 · 276-296 · 450-451
import { Menu as MenuIcon } from "lucide-react";
import { useEffect, useRef, useState, } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { IconButton } from "../button/IconButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useFocusInHeader, usePageVar } from "../layout/page-vars.js";
import { Drawer } from "../overlay/Drawer.js";
import { CountBadgeAnchor } from "../status/CountBadge.js";
import { useCurrent } from "./current.js";
/** 셸을 감싸는 컨테이너 — 셸 바(80 · 81)가 이 너비로 가로 메뉴 · 드로어를 고른다(05 60·70-2 · 3) */
export function Shell({ children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "shell"), className: "kui-shell", children: children }));
}
export function StickyHeader({ shrinkAt = 64, growAt = 8, children, ...rest }) {
    const ref = useRef(null);
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        let on = false;
        const update = () => {
            const next = on ? window.scrollY > growAt : window.scrollY > shrinkAt;
            if (next === on)
                return;
            on = next;
            setScrolled(next);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, [shrinkAt, growAt]);
    usePageVar("--kui-header-h", ref);
    useFocusInHeader(ref);
    return (_jsx("header", { ...domProps(rest, "site-header"), ref: ref, "data-scrolled": scrolled ? "" : undefined, className: "kui-site-header", children: _jsx("div", { className: "kui-site-header-in", children: children }) }));
}
/** 굵어져도 너비가 그대로 — 굵은 글을 같은 셀에 숨겨 너비를 잡는다(content: attr(data-t) — 두 번 읽히지 않음) */
export const NavLabel = ({ text }) => (_jsx("span", { className: "kui-nav-label", "data-t": text, children: text }));
export function NavLinks({ items, current, wideFrom = 1024, label, ...rest }) {
    const copy = useCopy();
    const now = useCurrent(items.map((i) => i.href), current);
    return (_jsx("nav", { ...domProps(rest, "nav-links"), "data-wide-from": wideFrom, "aria-label": label ?? copy.nav.main, className: "kui-nav-links", children: _jsx("ul", { className: "kui-nav-links-list", children: items.map((it) => (_jsx("li", { children: _jsxs(AppLink, { href: it.href, "aria-current": it.href === now ? "page" : undefined, "data-emphasis": it.isEmphasis ? "" : undefined, className: "kui-nav-link", children: [it.icon && (_jsx("span", { className: "kui-nav-icon", "aria-hidden": "true", children: it.icon })), _jsx(NavLabel, { text: it.label })] }) }, it.href))) }) }));
}
function NavDrawerRoot({ items, current, wideFrom = 1024, label, title, children, isOpen, defaultOpen, onOpenChange, ...rest }) {
    const copy = useCopy();
    const now = useCurrent(items.map((i) => i.href), current);
    return (_jsx("span", { ...domProps(rest, "nav-drawer"), "data-wide-from": wideFrom, className: "kui-nav-drawer", children: _jsxs(Drawer, { placement: "left", size: "menu", title: title, closeLabel: copy.nav.close, isOpen: isOpen, defaultOpen: defaultOpen, onOpenChange: onOpenChange, trigger: _jsx(IconButton, { variant: "ghost", tooltip: false, label: copy.nav.open, icon: _jsx(MenuIcon, { size: 20 }), "data-nav-trigger": "" }), children: [_jsx("nav", { "aria-label": label ?? copy.nav.main, children: _jsx("ul", { className: "kui-nav-rows", children: items.map((it) => (_jsx("li", { children: _jsxs(AppLink, { href: it.href, "aria-current": it.href === now ? "page" : undefined, "data-emphasis": it.isEmphasis ? "" : undefined, className: "kui-nav-row", children: [it.icon && (_jsx("span", { className: "kui-nav-icon", "aria-hidden": "true", children: it.icon })), _jsx(NavLabel, { text: it.label })] }) }, it.href))) }) }), children && _jsx("div", { className: "kui-nav-rows", children: children })] }) }));
}
/** 드로어 아래 그룹의 한 항목 — 메뉴 항목과 같은 형태(높이 --row-h + 4 · 아래 구분선 · 사이 0). NavDrawer.Row와 같다(서버 컴포넌트에서는 이 이름으로) */
export function NavDrawerRow({ href, icon, children, ...rest }) {
    return (_jsxs(AppLink, { ...domProps(rest), href: href, className: "kui-nav-row", children: [icon && (_jsx("span", { className: "kui-nav-icon", "aria-hidden": "true", children: icon })), _jsx(NavLabel, { text: children })] }));
}
// 점 붙은 이름(NavDrawer.Row)은 클라이언트 컴포넌트 안에서만 — 서버 컴포넌트는 NavDrawerRow(check:exports)
export const NavDrawer = Object.assign(NavDrawerRoot, { Row: NavDrawerRow });
export function HeaderIconLink({ href, label, icon, count = 0, isWideOnly = false, ...rest }) {
    return (_jsx("span", { ...domProps(rest, "header-icon-link"), "data-wide-only": isWideOnly ? "" : undefined, className: "kui-header-icon-wrap", children: _jsx(CountBadgeAnchor, { count: count, children: _jsx(AppLink, { href: href, "aria-label": label, className: "kui-header-icon", children: _jsx("span", { className: "kui-nav-icon", "aria-hidden": "true", children: icon }) }) }) }));
}
