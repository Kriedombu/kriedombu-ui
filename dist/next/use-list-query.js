"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 목록 쿼리를 주소 쿼리 하나로(명세 101 · 웹 list-filters.tsx · 어드민 list-nav.ts를 합침)
// 필터 · 정렬은 앱이 고른 기록(기본 replace), 페이지 이동만 push(05 70-7), 검색어는 늘 replace(05 60·70-17) — 스크롤 위치는 그대로(scroll: false)
// 늦게 온 앞 응답은 라우터가 버린다(transition 안의 이동 — 마지막 이동이 이긴다)
import { createContext, useContext, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BusyDot } from "../button/BusyMark.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { hrefWith as href, } from "../behavior/list-query.js";
import { useNavBusy } from "../behavior/nav-busy.js";
const PendingContext = createContext(null);
/** 안의 조건 바꾸기가 같은 isPending을 본다 */
export function ListQueryProvider({ children }) {
    const [isPending, start] = useTransition();
    return (_jsx(PendingContext.Provider, { value: { isPending, start }, children: children }));
}
/** 안의 조건 바꾸기가 도는 동안만 스피너와 읽는 글(list.pending) — 영역은 늘 있다(role="status") */
export function ListPending({ label, ...rest }) {
    const shared = useContext(PendingContext);
    const copy = useCopy();
    const text = label ?? copy.list.pending;
    const on = Boolean(shared?.isPending);
    return (_jsx("span", { ...domProps(rest, "list-pending"), className: "kui-busy-mark", role: "status", "data-pending": on ? "" : undefined, children: on && (_jsxs(_Fragment, { children: [_jsx(BusyDot, {}), _jsx("span", { className: "kui-sr-only", children: text })] })) }));
}
/** 페이지만 바꾸면 push, 검색어가 들면 replace, 나머지는 앱이 고른 기록 */
function historyFor(changes, history, searchKey) {
    const keys = Object.keys(changes);
    if (keys.length > 0 && keys.every((k) => k === "page"))
        return "push";
    if (keys.includes(searchKey))
        return "replace";
    return history;
}
/**
 * 목록 질의(검색어 · 거르개 · 페이지)를 주소에 두고 읽고 바꾼다(useSearchParams · router).
 * 훅이라 제 Suspense 경계를 둘 수 없다 — 정적으로 미리 그리는 경로면 이 훅을 호출하는 컴포넌트를 Suspense 경계 안에 둔다
 * (없으면 next build 실패 — missing-suspense-with-csr-bailout). 페이지가 searchParams를 받는 경로(요청마다 그림)는 경계 없이 된다
 */
export function useListQuery({ history = "replace", searchKey = "q", ...options } = {}) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const shared = useContext(PendingContext);
    const [ownPending, ownStart] = useTransition();
    const start = shared?.start ?? ownStart;
    const isPending = shared?.isPending ?? ownPending;
    useNavBusy(isPending);
    const hrefWith = (changes, o) => href(pathname, new URLSearchParams(params.toString()), changes, {
        ...options,
        ...o,
    });
    return {
        pathname,
        params,
        isPending,
        hrefWith,
        set: (changes, o) => {
            const mode = o?.history ?? historyFor(changes, history, searchKey);
            const to = hrefWith(changes, o);
            start(() => mode === "push"
                ? router.push(to, { scroll: false })
                : router.replace(to, { scroll: false }));
        },
        refresh: () => start(() => router.refresh()),
    };
}
