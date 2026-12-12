"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AriaRouter } from "../behavior/aria-router.js";
import { leaveTo, setNavigate, } from "../behavior/leave-guard-store.js";
/**
 * Next 앱의 루트에 한 번 — 링크 · 이동 · 떠날 때 안내를 Next 라우터로 잇는다
 * @root 앱 뿌리에 한 번 — docs/getting-started.md 5절(check:usage ⑪)
 */
export function NextRouter({ children, locale, timeZone, }) {
    const router = useRouter();
    const go = useCallback((href, mode) => mode === "replace" ? router.replace(href) : router.push(href), [router]);
    useEffect(() => setNavigate(go), [go]);
    return (_jsx(AriaRouter, { navigate: (href) => leaveTo(href), link: Link, locale: locale, timeZone: timeZone, children: children }));
}
