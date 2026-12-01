"use client";
// 경로가 바뀔 때만 맨 위에서 시작한다 — 조건 바꾸기는 그대로, 뒤로 · 앞으로는 브라우저가 기억한 자리(명세 107 · 어드민 shell/scroll-top.tsx)
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
export function ScrollTop() {
    const pathname = usePathname();
    const popped = useRef(false);
    const first = useRef(true);
    useEffect(() => {
        const on = () => {
            popped.current = true;
        };
        addEventListener("popstate", on);
        return () => removeEventListener("popstate", on);
    }, []);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        if (popped.current) {
            popped.current = false;
            return;
        }
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [pathname]);
    return null;
}
