"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 화면을 옮긴 뒤 제목을 한 번 읽는다(05 60-34) — 포커스는 옮기지 않는다
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
/** @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪) */
export function RouteAnnouncer() {
    const pathname = usePathname();
    const first = useRef(true);
    const [text, setText] = useState("");
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        const t = setTimeout(() => setText(document.querySelector("h1")?.textContent?.trim() || document.title), 100);
        return () => clearTimeout(t);
    }, [pathname]);
    return (_jsx("p", { role: "status", className: "kui-sr-only", "data-slot": "route-announcer", children: text }));
}
