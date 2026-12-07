"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 웹 셸 머리글 한 줄(SiteFrame 안쪽 — 결정 161 G1). 자리 순서는 틀이 고정한다: 로고 → 메뉴 → 빈칸 → 검색 → 아이콘 링크 → 모드 → 주요 행동 → 계정 → 서랍 단추
// 좁은 폭 옮김도 틀이 한다(Shell 칸 폭 하나로 — Atlassian navigation-system 「container widths」 · Carbon 햄버거 · Material overflow):
//  - 메뉴 · 모드 · 계정은 navWideFrom(768 · 1024) 아래 서랍으로(모드는 서랍 줄 · 계정은 서랍 안 같은 메뉴 단추 — 어드민 옆 막대 서랍의 사용자 메뉴와 같은 꼴)
//  - 검색은 칸 1024 아래 돋보기 단추 → 위 서랍(G1-2 가 · 잎 기본 프리셋 · Primer SubdomainNavBar.Search · Atlassian Search 아이콘)
//  - 주요 행동은 칸 640부터 머리글에(G1-3 나), 그 아래는 서랍 줄 — 서랍 줄은 머리글에서 숨긴 것만(같은 행동이 두 번 보이지 않게)
// 계정은 머리글자 + 이름 메뉴 단추(G1-4 다 · Polaris TopBar.UserMenu · APG Menu Button — 링크 항목 + 동작 항목)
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
import { UserMenu } from "./user-menu.js";
/** 주요 행동이 머리글에 보이기 시작하는 칸 폭(G1-3 나 — CSS의 @container kui-shell 640과 같은 값) */
const ACTION_FROM = 640;
const NO_KEYS = {
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
};
/** 머리글 검색 폼 — 자바스크립트 전에는 GET 폼, 붙은 뒤에는 앱 안 이동(머리글 · 서랍 상태가 남음 — 잎 search-form 꼴) */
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
/** 계정 메뉴 단추 — bar는 머리글(얼굴 + 이름) · row는 서랍 줄(얼굴 + 이름 + 보조 · 꽉 참) */
function AccountMenu({ account, variant, }) {
    const copy = useCopy();
    const named = [account.name, variant === "row" ? account.description : ""]
        .filter(Boolean)
        .join(" ");
    return (_jsx(UserMenu, { items: account.items, placement: variant === "bar" ? "bottom end" : "bottom start", trigger: _jsx(Button, { variant: "ghost", fullWidth: variant === "row", "aria-label": copy.userMenuFor(named), "data-slot": "site-account", "data-row": variant === "row" ? "" : undefined, children: variant === "bar" ? (_jsxs("span", { className: "kui-site-account", children: [_jsx(Avatar, { name: account.name, src: account.avatar, size: "md" }), _jsx("span", { className: "kui-site-account-name", children: account.name })] })) : (_jsx(Person, { name: account.name, src: account.avatar, description: account.description })) }) }));
}
/** 웹 셸 머리글 — 자리 · 순서 · 좁은 폭 옮김은 틀이 정하고 앱은 자료만 넘긴다 */
export function SiteBar({ brand, nav, navTitle, navWideFrom, tools, themeToggle, search, action, account, }) {
    const { name, href, logo, ...brandRest } = brand;
    // 주요 행동이 머리글에서 숨는 칸 폭인가 — 서랍(문서 밖 판)은 칸 질의를 못 받아 Shell 칸 폭을 재서 줄을 고른다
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
    return (_jsxs(StickyHeader, { children: [_jsxs(AppLink, { ...domProps(brandRest, "site-brand"), href: href, className: "kui-site-brand", children: [logo, name] }), _jsx(NavLinks, { items: nav, wideFrom: navWideFrom }), _jsx("span", { ref: probe, className: "kui-site-frame-gap" }), search && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-site-search", "data-slot": "site-search", children: _jsx(SiteSearch, { search: search }) }), _jsx("span", { className: "kui-site-search-open", children: _jsx(Drawer, { placement: "top", title: search.label, trigger: _jsx(IconButton, { variant: "ghost", tooltip: false, label: search.label, icon: _jsx(SearchIcon, { size: 20 }), "data-slot": "site-search-open" }), children: _jsx(SiteSearch, { search: search, autoFocus: true }) }) })] })), tools.map((t) => (_jsx(HeaderIconLink, { href: t.href, label: t.label, icon: t.icon, count: t.count }, t.href))), themeToggle && (_jsx("span", { className: "kui-site-wide", "data-wide-from": navWideFrom, "data-slot": "site-theme", children: _jsx(ThemeToggle, { variant: "icon" }) })), action && (_jsx("span", { className: "kui-site-action", "data-slot": "site-action", children: _jsx(ButtonLink, { href: action.href, children: action.label }) })), account && (_jsx("span", { className: "kui-site-wide", "data-wide-from": navWideFrom, children: _jsx(AccountMenu, { account: account, variant: "bar" }) })), _jsx(NavDrawer, { items: nav, title: navTitle, wideFrom: navWideFrom, children: (narrow && action) || account || themeToggle ? (_jsxs(_Fragment, { children: [narrow && action && (_jsx(NavDrawerRow, { href: action.href, "data-slot": "site-action-row", children: action.label })), account && _jsx(AccountMenu, { account: account, variant: "row" }), themeToggle && _jsx(ThemeToggle, { variant: "row" })] })) : null })] }));
}
