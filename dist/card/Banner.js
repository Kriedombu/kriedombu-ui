"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 55 Banner — 홍보 판(block) · 얇은 안내 띠(strip)(명세 40의 55 · 05 40-18 · 결정 161 빈틈 G6)
// 원본: 대런 웹 components/site/demo-bar.tsx:20-83(띠) · components/home/home-sections.tsx:57-92(배너)
// block 자료(G6 판정 — docs/빈틈-G-판정.md G6-1 … G6-12): 제목 위 표지 글(글 꼴 · Carbon Card eyebrow · Dawn caption) ·
//   행동 둘까지(primary + secondary — Polaris CalloutCard · MediaCard · Primer · Dawn) · 판 한 칸의 그림(끝 칸 글 3 : 그림 2 — Polaris MediaCard · Dawn split).
//   행동과 판 전체 링크(href)는 형으로 함께 못 쓴다 — 판 전체가 <a>면 안에 단추를 둘 수 없다(HTML a 내용 모형 · MDN).
//   바탕은 부품이 고른다: 행동이 있으면 옅은 판(--sel — 주 단추가 --action이라 같은 바탕에 묻힘 · G6-4), 없으면 --action. 판 밖으로 걸친 그림 · 최소 높이는 두지 않는다(G6-5 · G6-12)
import { ExternalLink } from "lucide-react";
import { useId, useRef } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { ButtonGroup } from "../button/ButtonGroup.js";
import { ButtonLink } from "../button/ButtonLink.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { usePageVar } from "../layout/page-vars.js";
import { Photo } from "../photo/Photo.js";
import { Truncate } from "../text/Truncate.js";
function Strip({ text, shortText, action, ...rest }) {
    const copy = useCopy();
    const ref = useRef(null);
    const hintId = useId();
    // 문서 흐름 안이고 고정하지 않는다 — 셸 밖 최소 높이에서만 뺀다(--kui-top-h)
    usePageVar("--kui-top-h", ref);
    const { variant: _v, ...dom } = rest;
    void _v;
    const hint = action?.hint ?? (action?.isNewTab ? copy.link.newTab : "");
    return (_jsx("div", { ref: ref, "data-slot": "banner", "data-variant": "strip", className: "kui-strip-box", "data-print-hide": "", children: _jsxs("div", { ...domProps(dom), role: "note", className: "kui-strip", children: [_jsx("span", { className: "kui-strip-text", "data-when": "wide", children: _jsx(Truncate, { children: text }) }), _jsx("span", { className: "kui-strip-text", "data-when": "narrow", children: _jsx(Truncate, { children: shortText ?? text }) }), action && (_jsxs(AppLink, { href: action.href, className: "kui-strip-link", "data-slot": "banner-link", "aria-describedby": hint ? hintId : undefined, title: action.hint, ...(action.isNewTab && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                    }), children: [action.label, action.isNewTab && _jsx(ExternalLink, { "aria-hidden": "true" }), hint && (_jsx("span", { id: hintId, hidden: true, children: hint }))] }))] }) }));
}
/** block 행동 줄 — 주 단추가 앞(판정 그림 G6-2 · Polaris CalloutCard · Dawn 단추 1 · 2) · 안내는 숨긴 설명 */
function BlockActions({ actions, }) {
    const id = useId();
    const list = actions.filter((a) => !!a);
    return (_jsxs("div", { className: "kui-banner-actions", children: [_jsx(ButtonGroup, { align: "start", children: list.map((a, i) => (_jsx(ButtonLink, { href: a.href, variant: i === 0 ? "primary" : "secondary", describedBy: a.hint ? `${id}-${i}` : undefined, ...(a.isNewTab && { target: "_blank" }), children: a.label }, `${i}-${a.href}`))) }), list.map((a, i) => a.hint && (_jsx("span", { id: `${id}-${i}`, hidden: true, children: a.hint }, i)))] }));
}
export function Banner(props) {
    if (props.variant === "strip")
        return _jsx(Strip, { ...props });
    const { title, description, href, actions, eyebrow, media, headingLevel = 2, variant: _v, ...rest } = props;
    void _v;
    const Heading = `h${headingLevel}`;
    const decorative = media ? media.alt.trim() === "" : false;
    const body = (_jsxs(_Fragment, { children: [_jsxs("div", { className: "kui-banner-body", children: [eyebrow && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-banner-eyebrow", children: eyebrow }), _jsx(SrGap, {})] })), _jsx(Heading, { className: "kui-banner-title", children: title }), description && (_jsxs("div", { className: "kui-banner-text", children: [href && _jsx(SrGap, {}), description] })), actions && _jsx(BlockActions, { actions: actions })] }), media && (_jsx("div", { className: "kui-banner-media", "data-decorative": decorative ? "" : undefined, children: _jsx(Photo, { src: media.src ?? null, alt: media.alt, seed: media.seed, cover: media.cover, placeholder: "tone", ratio: "16:9" }) }))] }));
    const attrs = {
        "data-variant": "block",
        "data-tone": actions ? "soft" : "action",
        "data-media": media ? "end" : undefined,
        className: "kui-banner",
    };
    // 판 칸 폭(640 — G6-6)을 재는 칸. 판 자신은 제 폭을 질의할 수 없어 감싼다(strip의 .kui-strip-box와 같은 꼴)
    return (_jsx("div", { className: "kui-banner-box", children: href ? (_jsx(AppLink, { ...domProps(rest, "banner"), href: href, ...attrs, children: body })) : (_jsx("div", { ...domProps(rest, "banner"), ...attrs, children: body })) }));
}
