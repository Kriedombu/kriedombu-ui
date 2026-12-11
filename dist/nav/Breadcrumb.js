"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 76 현재 위치(명세 60의 76 · 05 60·70-8) — nav + HeroUI Breadcrumbs(ol의 영어 이름 「Breadcrumbs」를 nav와 같은 글로 덮는다)
// page는 본문 위(웹, 줄바꿈), bar는 어드민 상단바(줄바꿈 없음 · 마지막 칸만 줄어 말줄임 · 28자 + 「…」)
// 링크는 react-aria 링크라 AriaRouter(100) 안에서 앱의 이동. SetCrumb은 그 화면이 보이는 동안 상단바(bar) 마지막 칸 글을 바꾼다 —
// parentHref를 주면 바로 위 칸(상위 화면)의 주소도 바꾼다: 상단바가 상위 이동 하나뿐인 셸(AdminFrame — 결정 147)에서 목록의 조건(필터 · 쪽)을
// 되살려 돌아가게(옛 머리 「뒤로」 + listBack이 하던 일)
// 원본: 웹 kit/page-crumbs.tsx:17-47 · 어드민 shell/topbar.tsx:18 · 56-84 · shell/crumb.tsx:9-35 · 견본 견본.jsx:175 · 되살림-B.jsx:124-132 · 252
import { Breadcrumbs } from "@heroui/react";
import { ChevronRight } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useCopy } from "../copy/copy-context.js";
import { graphemes } from "../core/count-text.js";
import { domProps } from "../core/dom-props.js";
const marks = new Map();
let last;
const subs = new Set();
const emit = () => {
    last = [...marks.values()].at(-1);
    subs.forEach((f) => f());
};
const subscribe = (f) => {
    subs.add(f);
    return () => {
        subs.delete(f);
    };
};
const useMark = () => useSyncExternalStore(subscribe, () => last, () => undefined);
/** SetCrumb이 정한 마지막 칸의 글(없으면 undefined) — 서버 첫 그림은 늘 undefined */
export function useCrumbLast() {
    return useMark()?.label;
}
/** 화면 안에 두면 그 화면이 보이는 동안 상단바(`bar`) 현재 위치의 마지막 칸이 이 글이 된다 — 전체 이름은 화면 제목(h1)에.
 *  parentHref는 바로 위 칸(상위 화면)의 주소 — 온 목록의 조건을 되살릴 때(listBack이 거른 주소). 둘이 붙어 있으면 나중에 붙은 것. 글이 바뀌어도 차례는 그대로 */
export function SetCrumb({ label, parentHref, }) {
    const [me] = useState(() => Symbol("SetCrumb"));
    useEffect(() => {
        marks.set(me, { label, parentHref });
        emit();
    }, [me, label, parentHref]);
    useEffect(() => () => {
        marks.delete(me);
        emit();
    }, [me]);
    return null;
}
/** 그림 글자 n개까지 + 「…」 */
export function clipText(text, max) {
    const seg = graphemes(text);
    return seg.length > max ? seg.slice(0, max).join("") + "…" : text;
}
export function Breadcrumb({ items, placement = "page", lastMax, label, ...rest }) {
    const copy = useCopy();
    const name = label ?? copy.breadcrumb;
    // SetCrumb은 상단바(bar)만 바꾼다 — 본문 위(page)는 화면이 items로 다 준다(원본: 어드민 shell/topbar.tsx만 useCrumbLast를 읽고 웹 kit/page-crumbs.tsx는 읽지 않음).
    // page까지 바꾸면 한 쪽의 다른 현재 위치(긴 글 줄바꿈)가 줄어 문서가 짧아지고 그 아래 단추가 누르는 자리에서 비켜난다(2026-12-01 breadcrumb/동1)
    const set = useMark();
    const override = placement === "bar" ? set : undefined;
    const max = lastMax ?? (placement === "bar" ? 28 : undefined);
    const list = items.map((c, i) => {
        if (i === items.length - 2 && override?.parentHref && c.href)
            return { ...c, href: override.parentHref };
        if (i !== items.length - 1)
            return c;
        const text = override?.label ?? c.label;
        return { ...c, label: max ? clipText(text, max) : text };
    });
    return (_jsx("nav", { ...domProps(rest, "breadcrumb"), "data-placement": placement, "aria-label": name, className: "kui-breadcrumb", children: _jsx(Breadcrumbs
        // 이름은 nav 하나에만 — ol에도 달면 「현재 위치」를 두 번 듣는다(결정 174 C3 · APG Breadcrumb).
        // react-aria는 이름이 없으면 영어 기본 이름을 달아 render로 지운다
        , { 
            // 이름은 nav 하나에만 — ol에도 달면 「현재 위치」를 두 번 듣는다(결정 174 C3 · APG Breadcrumb).
            // react-aria는 이름이 없으면 영어 기본 이름을 달아 render로 지운다
            render: (p) => _jsx("ol", { ...p, "aria-label": undefined }), className: "kui-crumbs", separator: _jsx(ChevronRight, { size: placement === "bar" ? 12 : 14, "aria-hidden": true }), children: list.map((c, i) => {
                const last = i === list.length - 1;
                return (_jsx(Breadcrumbs.Item, { href: last ? undefined : c.href, children: last ? (
                    // 지금 위치는 aria-current만 — react-aria는 role=link + aria-disabled로 그려 NVDA가 「사용불가」로 읽는다(결정 174 B4).
                    // 클래스 · data-current · data-disabled는 react-aria가 그리던 것 그대로(모양 같음)
                    () => (_jsx("span", { "data-slot": "link", className: "link breadcrumbs__link", "aria-current": "page", "data-current": "true", "data-disabled": "true", children: _jsx("span", { className: "kui-crumb-text", children: c.label }) }))) : (_jsx("span", { className: "kui-crumb-text", children: c.label })) }, `${i}-${c.label}`));
            }) }) }));
}
