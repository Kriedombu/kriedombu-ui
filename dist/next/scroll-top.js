"use client";
// 경로가 바뀔 때만 맨 위에서 시작한다 — 조건 바꾸기는 그대로, 뒤로 · 앞으로는 브라우저가 기억한 위치(명세 107 · 어드민 shell/scroll-top.tsx)
// 뒤로 · 앞으로는 두 길로 안다(popstate.ts — 듣는 순서와 상관없이): 경로 효과가 popstate 배달 중에 돌면 popstateNow(),
// 듣기가 먼저 돌면 그 popstate가 닿은 경로. breadcrumb은 그린 경로와 같을 때만 쓴다 — 경로가 바뀌지 않는 popstate(해시 뒤로 · 그림 전에
// 되돌아온 뒤로)의 표시가 남아 다음 링크 이동이 맨 위로 가지 않았다(같은 패턴 훑기 2026-12-03)
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { popstateNow } from "./popstate.js";
/** location.pathname은 퍼센트 인코딩 · usePathname은 풀린 글일 수 있다 — 같은 형식으로 */
const plain = (p) => {
    try {
        return decodeURI(p);
    }
    catch {
        return p;
    }
};
export function ScrollTop() {
    const pathname = usePathname();
    const popped = useRef(null);
    const first = useRef(true);
    /** 효과가 먼저 받은 popstate — 뒤에 오는 같은 사건의 듣기는 건너뛴다(popstate.ts — 듣는 순서와 상관없이) */
    const taken = useRef(null);
    useEffect(() => {
        const on = (e) => {
            if (e !== taken.current)
                popped.current = plain(location.pathname);
        };
        addEventListener("popstate", on);
        return () => removeEventListener("popstate", on);
    }, []);
    useEffect(() => {
        const pop = popped.current;
        popped.current = null;
        if (first.current) {
            first.current = false;
            return;
        }
        // popstate 배달 중에 그려졌다(Next가 먼저 들음) — 뒤로 · 앞으로다
        const ev = popstateNow();
        if (ev) {
            taken.current = ev;
            return;
        }
        if (pop === plain(pathname))
            return;
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [pathname]);
    return null;
}
