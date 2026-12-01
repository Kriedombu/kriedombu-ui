"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 80 · 81의 지금 위치를 Next 이동에 잇는다(05 「이동 · 글」 80 — NavLocation을 주지 않으면 popstate만 따라가 Next 이동을 놓친다)
// 셸(레이아웃)은 화면을 옮겨도 다시 그려지지 않으므로 지금 주소를 usePathname · useSearchParams로 받아 넘긴다. 셸을 이것으로 감싼다
import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { NavLocation } from "../nav/current.js";
export function NextNavLocation({ children }) {
    const pathname = usePathname();
    const search = useSearchParams().toString();
    const value = useMemo(() => ({ pathname, search: search ? `?${search}` : "" }), [pathname, search]);
    return _jsx(NavLocation, { value: value, children: children });
}
