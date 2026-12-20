"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 웹 셸 헤더 한 줄(SiteFrame 안쪽). 슬롯 순서는 템플릿이 고정한다: 로고 → 메뉴 → 빈칸 → 검색 → 아이콘 링크 → 보기 설정 → 모드 → 주요 액션 → 계정 → 드로어 버튼
// 좁은 너비 옮김도 템플릿이 한다(Shell 컨테이너 너비 하나로 — Atlassian navigation-system 「container widths」 · Carbon 햄버거 · Material overflow):
//  - 메뉴 · 모드 · 계정은 navWideFrom(768 · 1024) 아래 드로어로(모드는 드로어 항목 · 계정은 드로어 안 같은 메뉴 버튼 — 어드민 사이드바 드로어의 사용자 메뉴와 같은 패턴)
//  - 검색은 컨테이너 1024 아래 돋보기 버튼 → 위 드로어(사용하는 앱 기본 프리셋 · Primer SubdomainNavBar.Search · Atlassian Search 아이콘)
//  - 주요 액션은 컨테이너 640부터 헤더에, 그 아래는 드로어 항목 — 드로어 항목은 헤더에서 숨긴 것만(같은 액션이 두 번 보이지 않게)
// 계정은 이니셜 + 이름 메뉴 버튼(Polaris TopBar.UserMenu · APG Menu Button — 링크 항목 + 동작 항목)
import { Search as SearchIcon } from "lucide-react";
import { useEffect, useRef, useState, } from "react";
import { useRouter } from "react-aria/private/utils/openLink";
import { AppLink } from "../behavior/aria-router.js";
import { hrefWith } from "../behavior/list-query.js";
import { Button } from "../button/Button.js";
import { IconButton } from "../button/IconButton.js";
import { ButtonLink } from "../button/ButtonLink.js";
import { ThemeToggle } from "../button/ThemeToggle.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { observeSize } from "../core/observe-size.js";
import { SearchField } from "../input/SearchField.js";
import { HeaderIconLink, NavDrawer, NavDrawerRow, NavLinks, StickyHeader, } from "../nav/TopNav.js";
import { Drawer } from "../overlay/Drawer.js";
import { Avatar, Person } from "../text/Avatar.js";
import { SiteSettingsBody, SiteSettingsButton, } from "./site-settings.js";
import { SiteSectionNav, } from "./site-section-nav.js";
import { UserMenu } from "./user-menu.js";
/** 주요 액션이 헤더에 보이기 시작하는 컨테이너 너비(CSS의 @container kui-shell 640과 같은 값) */
const ACTION_FROM = 640;
const NO_KEYS = {
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
};
/** 헤더 검색 폼 — 자바스크립트 전에는 GET 폼, 하이드레이션 후에는 앱 안 이동(헤더 · 드로어 상태가 남음 — 사용하는 앱 search-form 패턴) */
function SiteSearch({ search, autoFocus, }) {
    const router = useRouter();
    const name = search.name ?? "q";
    return (_jsx(SearchField, { layout: "inside", label: search.label, placeholder: search.placeholder, name: name, action: search.action, autoFocus: autoFocus, isInstant: false, showResult: false, onSearch: (q) => {
            const href = hrefWith(search.action, {}, { [name]: q || null });
            if (router.isNative)
                return location.assign(href);
            const a = document.createElement("a");
            a.href = href;
            router.open(a, NO_KEYS, href, undefined);
        } }));
}
/** 계정 메뉴 버튼 — bar는 헤더(얼굴 + 이름) · row는 드로어 항목(얼굴 + 이름 + 보조 · 꽉 참) */
function AccountMenu({ account, variant, }) {
    const copy = useCopy();
    const named = [account.name, variant === "row" ? account.description : ""]
        .filter(Boolean)
        .join(" ");
    return (_jsx(UserMenu, { items: account.items, placement: variant === "bar" ? "bottom end" : "bottom start", trigger: _jsxs(Button, { variant: "ghost", fullWidth: variant === "row", "data-slot": "site-account", "data-row": variant === "row" ? "" : undefined, children: [_jsx("span", { className: "kui-sr-only", children: copy.userMenuFor(named) }), variant === "bar" ? (_jsxs("span", { className: "kui-site-account", "aria-hidden": "true", children: [_jsx(Avatar, { name: account.name, src: account.avatar, size: "md" }), _jsx("span", { className: "kui-site-account-name", children: account.name })] })) : (_jsx(Person, { name: account.name, src: account.avatar, description: account.description, "aria-hidden": "true" }))] }) }));
}
/** 웹 셸 헤더 — 슬롯 · 순서 · 좁은 너비 옮김은 템플릿이 정하고 앱은 데이터만 전달한다 */
export function SiteBar({ brand, nav, navTitle, navWideFrom, tools, themeToggle, search, settings, sectionNav, action, account, }) {
    const { name, href, logo, ...brandRest } = brand;
    // 주요 액션이 헤더에서 숨는 컨테이너 너비인가 — 드로어(문서 밖 패널)는 컨테이너 쿼리를 못 받아 Shell 컨테이너 너비를 측정해 줄을 고른다
    const probe = useRef(null);
    const [narrow, setNarrow] = useState(false);
    useEffect(() => {
        const shell = probe.current?.closest(".kui-shell");
        if (!shell || !action)
            return;
        const read = () => setNarrow(shell.clientWidth < ACTION_FROM);
        read();
        return observeSize(shell, read);
    }, [action]);
    return (_jsxs(StickyHeader, { children: [_jsxs(AppLink, { ...domProps(brandRest, "site-brand"), href: href, className: "kui-site-brand", children: [logo, name] }), _jsx(NavLinks, { items: nav, wideFrom: navWideFrom }), _jsx("span", { ref: probe, className: "kui-site-frame-gap" }), search && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-site-search", "data-slot": "site-search", children: _jsx(SiteSearch, { search: search }) }), _jsx("span", { className: "kui-site-search-open", children: _jsx(Drawer, { placement: "top", title: search.label, trigger: _jsx(IconButton, { variant: "ghost", tooltip: false, label: search.label, icon: _jsx(SearchIcon, { size: 20 }), "data-slot": "site-search-open" }), children: _jsx(SiteSearch, { search: search, autoFocus: true }) }) })] })), tools.map((t) => (_jsx(HeaderIconLink, { href: t.href, label: t.label, icon: t.icon, count: t.count }, t.href))), settings && (_jsx("span", { className: "kui-site-wide", "data-wide-from": navWideFrom, "data-slot": "site-settings-bar", children: _jsx(SiteSettingsButton, { settings: settings }) })), themeToggle && (_jsx("span", { className: "kui-site-wide", "data-wide-from": navWideFrom, "data-slot": "site-theme", children: _jsx(ThemeToggle, { variant: "icon" }) })), action && (_jsx("span", { className: "kui-site-action", "data-slot": "site-action", children: _jsx(ButtonLink, { href: action.href, children: action.label }) })), account && (_jsx("span", { className: "kui-site-wide", "data-wide-from": navWideFrom, children: _jsx(AccountMenu, { account: account, variant: "bar" }) })), _jsx(NavDrawer, { items: nav, title: navTitle, wideFrom: navWideFrom, children: (narrow && action) ||
                    account ||
                    themeToggle ||
                    settings ||
                    sectionNav ? (_jsxs(_Fragment, { children: [sectionNav && _jsx(SiteSectionNav, { nav: sectionNav }), narrow && action && (_jsx(NavDrawerRow, { href: action.href, "data-slot": "site-action-row", children: action.label })), account && _jsx(AccountMenu, { account: account, variant: "row" }), themeToggle && _jsx(ThemeToggle, { variant: "row" }), settings && (_jsxs("section", { "aria-label": settings.label, className: "kui-site-set-drawer", "data-slot": "site-settings-row", children: [_jsx("span", { className: "kui-site-set-label", children: settings.label }), _jsx(SiteSettingsBody, { settings: settings })] }))] })) : null })] }));
}
