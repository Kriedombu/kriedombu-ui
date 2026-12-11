"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 116 오류 요약 — 대런 어드민 error-summary.tsx. 제출 뒤 초점은 앱이 ref로 준다(다음 프레임)
// 항목은 75 TextLink(둘레 글색 · 혼자 선 링크 — 눌리는 높이 24). 크기 · 띄움은 요약의 목록 글을 따른다(notice.css)
import { useId } from "react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { TextLink } from "../nav/TextLink.js";
import { AlertFrame } from "./Alert.js";
const FOCUSABLE = 'input:not([type="hidden"]):not(:disabled),textarea:not(:disabled),select:not(:disabled),button:not(:disabled),[tabindex]:not([tabindex="-1"])';
/** 앵커의 요소 — 묶음이면 안의 눌리는 요소 */
function go(href) {
    const el = document.getElementById(decodeURIComponent(href.slice(1)));
    if (!el)
        return;
    const to = el.querySelector("[data-focus-target]") ??
        (el.matches(FOCUSABLE) ? el : el.querySelector(FOCUSABLE)) ??
        el;
    // 고정 머리글 · 아래 막대에 가리지 않게 — scroll-padding을 지키는 길로
    to.focus({ preventScroll: true });
    (to.closest("[data-invalid][data-slot]") ?? to).scrollIntoView({
        block: "nearest",
    });
}
export function ErrorSummary({ ref, items, title, hint, onGo, ...rest }) {
    const copy = useCopy();
    const titleId = useId();
    if (!items.length)
        return null;
    const onClick = (e, it) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
            return;
        e.preventDefault();
        if (onGo)
            onGo(it.key);
        else
            go(it.href);
    };
    return (_jsx("div", { ...domProps(rest, "error-summary"), ref: ref, role: "group", tabIndex: -1, "aria-labelledby": titleId, className: "kui-error-summary", children: _jsx(AlertFrame, { tone: "danger", titleId: titleId, 
            // 요약 제목은 h2 — 제목으로 건너뛰는 사람이 오류 요약에 닿는다(결정 174 D5 · GOV.UK error summary)
            titleAs: "h2", title: title ?? copy.errorSummary.title(items.length), description: hint ?? copy.errorSummary.hint, children: _jsx("ul", { className: "kui-alert-list", children: items.map((it) => (_jsx("li", { children: _jsx(TextLink, { href: it.href, tone: "inherit", isStandalone: true, onClick: (e) => onClick(e, it), children: copy.errorSummary.item(it.label, it.message) }) }, it.key))) }) }) }));
}
