"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// HeroUI · react-aria 링크와 안쪽 글 링크를 앱의 이동으로 잇고 로캘을 고정한다(명세 100). 루트에 한 번
import { createContext, useContext, useLayoutEffect, useMemo, } from "react";
import { I18nProvider, RouterProvider } from "react-aria-components";
import { guardGhostClicks } from "./ghost-click.js";
import { requestLeave } from "./leave-guard-store.js";
const LinkContext = createContext({ link: null, timeZone: "Asia/Seoul" });
export function AriaRouter({ navigate, link = null, locale = "ko-KR", timeZone = "Asia/Seoul", children, }) {
    const value = useMemo(() => ({ link, timeZone }), [link, timeZone]);
    // 고스트 클릭 막기(결정 186 — ghost-click.ts) — 앱 뿌리에 한 번. 레이아웃 효과라 자식의 효과(떠날 때 안내의 클릭 듣개)보다 먼저 듣는다
    useLayoutEffect(() => guardGhostClicks(), []);
    return (_jsx(I18nProvider, { locale: locale, children: _jsx(RouterProvider, { navigate: (href) => requestLeave(() => navigate(String(href))), children: _jsx(LinkContext.Provider, { value: value, children: children }) }) }));
}
export const useTimeZone = () => useContext(LinkContext).timeZone;
const isInner = (href) => Boolean(href && href.startsWith("/") && !href.startsWith("//"));
/** 안쪽 주소는 앱의 링크 부품, 바깥 · 새 탭 · 내려받기는 <a> */
export function AppLink({ scroll, prefetch, replace, ...props }) {
    const { link: Link } = useContext(LinkContext);
    const plain = !Link ||
        !isInner(props.href) ||
        props.download !== undefined ||
        (props.target !== undefined && props.target !== "_self");
    if (plain)
        return _jsx("a", { ...props });
    return (_jsx(Link, { ...props, ...(scroll !== undefined && { scroll }), ...(prefetch !== undefined && { prefetch }), ...(replace !== undefined && { replace }) }));
}
