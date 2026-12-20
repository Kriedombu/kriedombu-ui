"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 88 아바타 · 사람(명세 60의 88 · 05 60-12) — HeroUI Avatar(사진을 못 받으면 첫 글자). radius 8(9B — 동그라미 아님)
// 첫 글자는 앞뒤 빈칸을 떼고 첫 렌더 글자(이모지 · 결합 글자도 한 자), 비면 사람 그림. 그림은 장식 — 혼자 설 때만 isAlone으로 이름을 단다
// 원본: 어드민 kit/side-panel.tsx:63-75 · shell/user-menu.tsx:37-41 · 데모 데모.jsx:187 · 컴포넌트.css:54 · 102 · 423
import { Avatar as HeroAvatar } from "@heroui/react";
import { User } from "lucide-react";
import { graphemes } from "../core/count-text.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
/** 앞뒤 빈칸을 뗀 첫 렌더 글자 — 비면 "" */
export function firstGrapheme(name) {
    const t = name.trim();
    if (!t)
        return "";
    return graphemes(t)[0] ?? "";
}
export function Avatar({ name, src, size = "lg", isAlone = false, ...rest }) {
    const first = firstGrapheme(name);
    return (_jsxs(HeroAvatar, { ...domProps(rest, "avatar"), "data-size": size, className: "kui-avatar", ...(isAlone
            ? { role: "img", "aria-label": name.trim() || undefined }
            : { "aria-hidden": true }), children: [src && _jsx(HeroAvatar.Image, { src: src, alt: "", className: "kui-avatar-img" }), _jsx(HeroAvatar.Fallback, { className: "kui-avatar-fallback", "data-initial": first || undefined, children: first ? null : _jsx(User, { "aria-hidden": "true" }) })] }));
}
/** 아바타 + 이름 + 보조 — 이름은 글로 한 번만 읽힌다 */
export function Person({ name, src, description, size, ...rest }) {
    return (_jsxs("span", { ...domProps(rest, "person"), className: "kui-person", children: [_jsx(Avatar, { name: name, src: src, size: size ?? (description ? "text" : "sm") }), _jsxs("span", { className: "kui-person-text", children: [_jsx("span", { className: "kui-person-name", children: name }), description != null && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-person-desc", children: description })] }))] }), _jsx(SrGap, {})] }));
}
