"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 뒤로 · 앞으로로 돌아온 화면을 서버에서 다시 받는다(명세 103 · 대런 웹 site/back-forward-refresh.tsx)
// 캐시에 있는 화면을 그린 뒤에만 router.refresh() 한 번 — 캐시에 없어 서버에서 받아 그린 화면은 이미 새것이라 부르지 않는다(두 번 받지 않게)
//  - Next 16.4.2(대런 실측): popstate 처리가 캐시의 화면을 같은 일(task) 안에서 먼저 그린다 → popstate에서 「방금 이 화면을 그렸나」를 본다
//  - Next 16.4.5(이 레포 실측 2026-11-27): popstate가 먼저 오고 그림은 그 뒤(transition). refresh 뒤의 낡은 캐시 화면은 Next가 그린 직후
//    스스로 다시 받는다 → 그린 뒤 잠깐 「popstate 뒤에 이 주소의 RSC를 받았나」를 자원 기록(performance resource)으로 보고, 받지 않았으면 부른다.
//    두 순서를 다 받는다 — 판을 올리면 다시 잰다. Next 16.5.0(2026-12-03): 세 엔진 5번씩 모두 popstate 먼저(16.4.5와 같음)
// 「방금 그렸나」는 그린 때(performance.now)와 popstate 사건이 생긴 때(e.timeStamp)를 견준다. 예전에는 그린 뒤 setTimeout 0까지를 「같은 일」로
//  보았는데, 주 스레드가 밀려 그 타이머가 늦게 돌면 뒤에 온 해시 이동의 popstate까지 「방금 그린 화면」으로 보고 refresh를 불렀다(해시도 지워짐 — D8 후속)
// 살피는 동안(popstate부터 0.6초 창이 끝날 때까지 · 부른 refresh가 그려질 때까지) <html data-kui-back-refresh> — 끝나면 속성째 지운다(있는지만 봄).
//  화면에는 보이지 않는다. 시험이 「돌아온 뒤 할 일이 끝났다」를 실제 시간 대신 이 표시로 기다린다(창의 끝이 바깥에 보이게 — D8 후속)
//  듣는 순서와 상관없이(D10 ⑥ 다시 재기): Next의 popstate 듣기가 먼저 돌면 React가 그 사건 안에서 새 주소를 그려 효과가 이 부품의 듣기보다 먼저 온다
//  (크로뮴 · 이 부품이 경계 안에서 늦게 붙을 때 — popstate.ts). 그때는 효과가 popstateNow()로 그 사건을 받아 같은 길(0.6초 지켜보기)로 가고, 뒤에 오는 듣기는 넘긴다
//  질의(useSearchParams)를 읽으므로 제 Suspense 경계 안에서 돈다(D10 ⑥ 고침 2 — 앱이 경계를 두지 않아도 정적 경로의 next build가 통과. 그리는 것이 없어 경계의 빈 그림과 같음)
import { Suspense, useEffect, useEffectEvent, useRef, useTransition, } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { popstateNow } from "./popstate.js";
/** 화면 열쇠 — 경로 + 정리한 질의(location · useSearchParams의 인코딩 차이를 없앤다) */
function pageKey(pathname, search) {
    const q = new URLSearchParams(search).toString();
    return q ? `${pathname}?${q}` : pathname;
}
/** 그린 뒤 Next 스스로의 다시 받기를 기다리는 길이 — 이보다 늦게 끝나는 받기(느린 망)면 두 번 받을 수 있다 */
const WAIT_MS = 600;
/** 살피는 동안 <html>에 켜는 표시 — 부품이 여럿이면 세고, 마지막이 끝나면 속성째 지운다 */
const MARK = "data-kui-back-refresh";
let watching = 0;
function watch() {
    if (!watching++)
        document.documentElement.setAttribute(MARK, "");
    return () => {
        if (!--watching)
            document.documentElement.removeAttribute(MARK);
    };
}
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
/** 뒤로 · 앞으로로 돌아온 화면을 서버에서 다시 받는다 — 앱에 한 번. 제 Suspense 경계 안에서 질의를 읽는다(앱이 경계를 두지 않음) */
export function BackForwardRefresh() {
    return (_jsx(Suspense, { fallback: null, children: _jsx(BackForwardWatch, {}) }));
}
function BackForwardWatch() {
    const router = useRouter();
    const pathname = usePathname();
    const search = useSearchParams().toString();
    const [refreshing, startTransition] = useTransition();
    /** 마지막으로 그린 화면 — at은 popstate 없이 그린 때. popstate를 받아 그린 화면은 -1(뒤에 오는 popstate의 「방금 그린 화면」이 아니다) */
    const shown = useRef(null);
    /** 그리기 전에 온 popstate — 다음 그림이 받는다 */
    const popped = useRef(null);
    /** 살피는 중이면 표시를 끝내는 함수 */
    const unwatch = useRef(null);
    /** 부른 refresh가 그려지기를 기다리는 중 */
    const asked = useRef(false);
    /** 효과가 먼저 받은 popstate(그 사건 안에서 그려짐) — 뒤에 오는 같은 사건의 듣기는 넘긴다 */
    const taken = useRef(null);
    const begin = useEffectEvent(() => {
        unwatch.current ??= watch();
    });
    // 살피기 끝 — 부른 refresh가 아직 그려지지 않았으면 그것이 끝낸다(force는 그 끝 · 떼어 냄)
    const end = useEffectEvent((force = false) => {
        if (asked.current && !force)
            return;
        asked.current = false;
        unwatch.current?.();
        unwatch.current = null;
    });
    const refresh = useEffectEvent(() => {
        begin();
        asked.current = true;
        startTransition(() => router.refresh());
    });
    useEffect(() => {
        const onPop = (e) => {
            if (e === taken.current)
                return;
            const target = pageKey(location.pathname, location.search);
            const s = shown.current;
            if (s?.key === target) {
                popped.current = null;
                // 이 popstate를 처리하며 그렸다(Next 16.4.2 순서) — 캐시의 화면이라 새로 받는다
                if (s.at >= e.timeStamp)
                    refresh();
                // 같은 화면(해시만 바뀜) — 새로 그릴 것이 없다
                else
                    end();
                return;
            }
            begin();
            popped.current = { key: target, at: performance.now() };
        };
        // 다른 사이트에서 돌아와 bfcache로 살아난 화면도 새로 받는다(05 60·70-19)
        const onShow = (e) => {
            if (e.persisted)
                refresh();
        };
        window.addEventListener("popstate", onPop);
        window.addEventListener("pageshow", onShow);
        return () => {
            window.removeEventListener("popstate", onPop);
            window.removeEventListener("pageshow", onShow);
            end(true);
        };
    }, []);
    // 부른 refresh가 그려졌다(transition 끝) — 살피기 끝
    useEffect(() => {
        if (!refreshing && asked.current)
            end(true);
    }, [refreshing]);
    useEffect(() => {
        const now = pageKey(pathname, search);
        // popstate 배달 중에 그려졌다(Next가 먼저 들음) — 이 사건을 여기서 받는다. 때는 사건이 생긴 때(Next의 받기는 그 뒤에 시작)
        const ev = popstateNow();
        if (ev) {
            taken.current = ev;
            if (!popped.current) {
                begin();
                popped.current = {
                    key: pageKey(location.pathname, location.search),
                    at: ev.timeStamp,
                };
            }
        }
        const pop = popped.current;
        popped.current = null;
        if (!pop) {
            shown.current = { key: now, at: performance.now() };
            // popstate 없이 옮김(링크 · push · 조건 바꾸기) — 살피던 창이 있었으면 그 창은 끝났다
            end();
            return;
        }
        shown.current = { key: now, at: -1 };
        if (pop.key !== now)
            return end();
        // 낡은 캐시의 화면이면 Next가 그린 직후 스스로 다시 받는다 — 그 받기가 끝나는 것을 잠깐(WAIT_MS) 지켜보고, 없으면 부른다
        const until = performance.now() + WAIT_MS;
        let timer;
        const check = () => {
            if (fetchedSince(now, pop.at))
                end();
            else if (performance.now() < until)
                timer = setTimeout(check, 50);
            else
                refresh();
        };
        timer = setTimeout(check, 50);
        return () => clearTimeout(timer);
    }, [pathname, search]);
    return null;
}
