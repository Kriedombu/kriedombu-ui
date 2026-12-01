"use client";
// 뒤로 · 앞으로로 돌아온 화면을 서버에서 다시 받는다(명세 103 · 대런 웹 site/back-forward-refresh.tsx)
// 캐시에 있는 화면을 그린 뒤에만 router.refresh() 한 번 — 캐시에 없어 서버에서 받아 그린 화면은 이미 새것이라 부르지 않는다(두 번 받지 않게)
//  - Next 16.4.2(대런 실측): popstate 처리가 캐시의 화면을 같은 일(task) 안에서 먼저 그린다 → popstate에서 「방금 이 화면을 그렸나」를 본다
//  - Next 16.4.5(이 레포 실측 2026-11-27): popstate가 먼저 오고 그림은 그 뒤(transition). refresh 뒤의 낡은 캐시 화면은 Next가 그린 직후
//    스스로 다시 받는다 → 그린 뒤 잠깐 「popstate 뒤에 이 주소의 RSC를 받았나」를 자원 기록(performance resource)으로 보고, 받지 않았으면 부른다.
//    두 순서를 다 받는다 — 판을 올리면 다시 잰다
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
/** 화면 열쇠 — 경로 + 정리한 질의(location · useSearchParams의 인코딩 차이를 없앤다) */
function pageKey(pathname, search) {
    const q = new URLSearchParams(search).toString();
    return q ? `${pathname}?${q}` : pathname;
}
/** 그린 뒤 Next 스스로의 다시 받기를 기다리는 길이 — 이보다 늦게 끝나는 받기(느린 망)면 두 번 받을 수 있다 */
const WAIT_MS = 600;
/** at 뒤에 그 화면의 RSC를 서버에서 받았나 */
function fetchedSince(key, at) {
    if (typeof performance === "undefined")
        return false;
    return performance.getEntriesByType("resource").some((e) => {
        if (e.startTime < at || !e.name.includes("_rsc="))
            return false;
        const u = new URL(e.name);
        u.searchParams.delete("_rsc");
        return pageKey(u.pathname, u.search) === key;
    });
}
export function BackForwardRefresh() {
    const router = useRouter();
    const pathname = usePathname();
    const search = useSearchParams().toString();
    /** 이번 일(task)에 막 그린 화면 — 다음 일에서 지운다 */
    const fresh = useRef(null);
    /** 그리기 전에 온 popstate — 다음 그림이 받는다 */
    const popped = useRef(null);
    useEffect(() => {
        const onPop = () => {
            const target = pageKey(location.pathname, location.search);
            if (fresh.current === target) {
                fresh.current = null;
                popped.current = null;
                router.refresh();
                return;
            }
            popped.current = { key: target, at: performance.now() };
        };
        // 다른 사이트에서 돌아와 bfcache로 살아난 화면도 새로 받는다(05 60·70-19)
        const onShow = (e) => {
            if (e.persisted)
                router.refresh();
        };
        window.addEventListener("popstate", onPop);
        window.addEventListener("pageshow", onShow);
        return () => {
            window.removeEventListener("popstate", onPop);
            window.removeEventListener("pageshow", onShow);
        };
    }, [router]);
    useEffect(() => {
        const now = pageKey(pathname, search);
        const pop = popped.current;
        popped.current = null;
        if (pop) {
            if (pop.key !== now)
                return;
            // 낡은 캐시의 화면이면 Next가 그린 직후 스스로 다시 받는다 — 그 받기가 끝나는 것을 잠깐(WAIT_MS) 지켜보고, 없으면 부른다
            const until = performance.now() + WAIT_MS;
            let timer;
            const check = () => {
                if (fetchedSince(now, pop.at))
                    return;
                if (performance.now() < until)
                    timer = setTimeout(check, 50);
                else
                    router.refresh();
            };
            timer = setTimeout(check, 50);
            return () => clearTimeout(timer);
        }
        fresh.current = now;
        const t = setTimeout(() => {
            if (fresh.current === now)
                fresh.current = null;
        }, 0);
        return () => clearTimeout(t);
    }, [pathname, search, router]);
    return null;
}
