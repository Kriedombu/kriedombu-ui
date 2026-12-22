"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 55 Banner — 홍보 패널(block) · 얇은 안내 밴드(strip)(명세 40의 55 · 05 40-18)
// 원본: 대런 웹 components/site/demo-bar.tsx:20-83(밴드) · components/home/home-sections.tsx:57-92(배너)
// block 데이터: 제목 위 eyebrow(텍스트 형태 · Carbon Card eyebrow · Dawn caption) ·
//   액션 둘까지(primary + secondary — Polaris CalloutCard · MediaCard · Primer · Dawn) · 패널 한 열의 그림(끝 열 글 3 : 그림 2 — Polaris MediaCard · Dawn split).
//   액션과 패널 전체 링크(href)는 형으로 함께 못 쓴다 — 패널 전체가 <a>면 안에 버튼을 둘 수 없다(HTML a 내용 모형 · MDN).
//   바탕은 컴포넌트가 고른다: 액션이 있으면 옅은 패널(--sel — primary 버튼이 --action이라 같은 바탕에 묻힘), 없으면 --action. 패널 밖으로 오버랩한 그림 · 최소 높이는 두지 않는다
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
function Strip({ text, shortText, action, isTop = true, ...rest }) {
    const copy = useCopy();
    const ref = useRef(null);
    const hintId = useId();
    // 문서 흐름 안이고 고정하지 않는다 — 셸 밖 최소 높이에서만 뺀다(--kui-top-h). 위 밴드가 아닌 자리(바닥 밴드)는 적지 않는다
    usePageVar("--kui-top-h", ref, isTop);
    const { variant: _v, ...dom } = rest;
    void _v;
    const hint = action?.hint ?? (action?.isNewTab ? copy.link.newTab : "");
    return (_jsx("div", { ref: ref, "data-slot": "banner", "data-variant": "strip", className: "kui-strip-box", "data-print-hide": "", children: _jsxs("div", { ...domProps(dom), role: "region", className: "kui-strip", children: [_jsx("span", { className: "kui-strip-text", "data-when": "wide", children: _jsx(Truncate, { children: text }) }), _jsx("span", { className: "kui-strip-text", "data-when": "narrow", children: _jsx(Truncate, { children: shortText ?? text }) }), action && (_jsxs(AppLink, { href: action.href, className: "kui-strip-link", "data-slot": "banner-link", "aria-describedby": hint ? hintId : undefined, title: action.hint, ...(action.isNewTab && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                    }), children: [action.label, action.isNewTab && _jsx(ExternalLink, { "aria-hidden": "true" }), hint && (_jsx("span", { id: hintId, hidden: true, children: hint }))] }))] }) }));
}
/** block 액션 바 — primary 버튼이 앞(판정 그림 · Polaris CalloutCard · Dawn 버튼 1 · 2) · 안내는 숨긴 설명 */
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
    // 패널 너비(640)를 측정하는 영역. 패널 자신은 제 너비를 질의할 수 없어 감싼다(strip의 .kui-strip-box와 같은 패턴)
    return (_jsx("div", { className: "kui-banner-box", children: href ? (_jsx(AppLink, { ...domProps(rest, "banner"), href: href, ...attrs, children: body })) : (_jsx("div", { ...domProps(rest, "banner"), ...attrs, children: body })) }));
}
/** 템플릿 안쪽(패키지 밖으로 내보내지 않음) — 위 밴드가 아닌 자리의 strip(셸 없는 템플릿 바닥 밴드). 모양 · 읽기는 Banner strip 그대로이고
 *  셸 밖 최소 높이(--kui-top-h)에 제 높이를 적지 않는다 — 바닥 밴드는 그 최소 높이 안에 든다 */
export function BottomStrip(props) {
    return _jsx(Strip, { ...props, variant: "strip", isTop: false });
}
