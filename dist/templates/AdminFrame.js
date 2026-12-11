"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 틀 · 어드민 셸(옆 이동 막대 + 상단바) — 영역 nav(brand · 메뉴 · user) → bar(메뉴 단추 · 접기 단추 · crumbs · 모드 메뉴) → main(D10 ④)
// 81 SideNav · 76 Breadcrumb(bar) · 11 ThemeMenu를 한 뼈대로. 상단바 높이는 머리글과 같은 식(--c-h + --gut + --k — 05 60·70-4) · 층 40(05 70-8)
// 옆 막대는 Shell 칸이 768 아래면 메뉴 단추 + 서랍(05 60·70-2 · 3). 상단바는 인쇄에서 빠진다(data-slot="top-bar" — 05 단추 8)
// 앱은 테마 · 모서리(Scope)와 지금 위치 공급자(kriedombu-ui/next NextNavLocation)로 감싸고, 마지막 빵 조각은 화면이 SetCrumb으로 바꾼다
// 근거: Atlassian navigation-system(SideNav → TopNav → Main — 순서가 Tab · 화면 읽기 순서) · Primer PageLayout Pane · 70 틀 공통 · W2 판정 3-2 · 7
// 결정 161 G2(B — 자료형): 아래 자리 사용자 메뉴는 자료(user.items — 웹 SiteFrame account와 같은 형 · Polaris TopBar.UserMenu) · 접힘은 SideNav와 같은 이름의
// 평평한 셋(defaultIsRail · isRail · onRailChange — Carbon · Atlassian · ProLayout) · 지금 위치는 current 통과(안 주면 NavLocation 자동).
// 접힘 저장(쿠키)은 앱 몫 — 서버 레이아웃이 읽어 defaultIsRail로, onRailChange에서 적는다(Atlassian 「persisted state … onCollapse」 · 명세 81)
import { useEffect, useRef } from "react";
import { Button } from "../button/Button.js";
import { ThemeMenu } from "../button/ThemeMenu.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { usePageVar } from "../layout/page-vars.js";
import { Breadcrumb } from "../nav/Breadcrumb.js";
import { SideNav, SideNavRailToggle, SideNavRoot, SideNavTrigger, useSideFootRail, } from "../nav/SideNav.js";
import { Shell } from "../nav/TopNav.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { Person } from "../text/Avatar.js";
import { SkipLink } from "./skip-link.js";
import { UserMenu } from "./user-menu.js";
function TopBar({ crumbs }) {
    const ref = useRef(null);
    usePageVar("--kui-header-h", ref);
    return (_jsxs("header", { ref: ref, "data-slot": "top-bar", className: "kui-admin-bar", children: [_jsx(SideNavTrigger, {}), _jsx(SideNavRailToggle, {}), _jsx("div", { className: "kui-admin-crumbs", children: _jsx(Breadcrumb, { placement: "bar", items: crumbs }) }), _jsx(ThemeMenu, {})] }));
}
/** 아래 자리의 사람 — items가 있으면 사용자 메뉴 단추(Person sm · 접근 이름 「사용자 메뉴: 이름 보조」 — WCAG 2.5.3 · 메뉴는 단추 위로).
 *  접힌 막대(56)에서는 얼굴만 보이고 올리면 이름 풍선(기다림 0 — 옆 막대 항목과 같은 풍선 · G2-3 가) */
function AdminUser({ user }) {
    const copy = useCopy();
    const isRail = useSideFootRail();
    const { name, description, avatar, items } = user;
    if (!items?.length)
        return _jsx(Person, { name: name, description: description, src: avatar });
    const button = (_jsx(Button, { variant: "ghost", fullWidth: true, "aria-label": copy.userMenuFor([name, description].filter(Boolean).join(" ")), "data-slot": "admin-user", children: _jsx(Person, { size: "sm", name: name, description: description, src: avatar }) }));
    return (_jsx(UserMenu, { items: items, placement: "top start", trigger: isRail ? (_jsx(Tooltip, { content: name, delay: 0, describes: false, placement: "end", offset: 8, children: button })) : (button) }));
}
/** 옆 막대에 내린 만큼(--_scrolled)을 적는다 — 틀 위 띠(--kui-top-h)가 보이는 동안 막대를 그만큼 줄이는 데 쓴다(결함 F7 · templates.css).
 *  화면 높이를 넘는 띠는 없으니 화면 높이에서 멈춘다(더 내려도 다시 적지 않음) */
function useScrolled(ref) {
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        let last = -1;
        const write = () => {
            const v = Math.round(Math.min(Math.max(window.scrollY, 0), window.innerHeight));
            if (v === last)
                return;
            last = v;
            el.style.setProperty("--_scrolled", `${v}px`);
        };
        write();
        window.addEventListener("scroll", write, { passive: true });
        window.addEventListener("resize", write);
        return () => {
            window.removeEventListener("scroll", write);
            window.removeEventListener("resize", write);
            el.style.removeProperty("--_scrolled");
        };
    }, [ref]);
}
/** 어드민 셸 틀 */
export function AdminFrame({ brand, nav, user, crumbs, isRail, defaultIsRail, onRailChange, current, children, ...rest }) {
    const { name, logo, ...brandRest } = brand;
    const sideRef = useRef(null);
    useScrolled(sideRef);
    return (_jsxs(Shell, { ...domProps(rest), children: [_jsx(SkipLink, {}), _jsx(SideNavRoot, { items: nav, isRail: isRail, defaultIsRail: defaultIsRail, onRailChange: onRailChange, current: current, logo: logo, brand: _jsx("span", { ...domProps(brandRest, "admin-brand"), className: "kui-admin-brand", children: name }), footer: user ? _jsx(AdminUser, { user: user }) : undefined, children: _jsxs("div", { className: "kui-admin-frame", children: [_jsx("div", { ref: sideRef, className: "kui-admin-side", children: _jsx(SideNav, {}) }), _jsxs("div", { className: "kui-admin-body", children: [_jsx(TopBar, { crumbs: crumbs }), _jsx("main", { id: "main", tabIndex: -1, className: "kui-admin-main", children: children })] })] }) })] }));
}
