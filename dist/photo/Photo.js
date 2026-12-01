"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 89 사진(실패 대비) — 비율 틀(110) 안에 img. 없거나 받지 못하면 자리표시(깨진 그림을 보이지 않는다). 대런 웹 product-photo.tsx · product-card.tsx ProductThumb
// next/image를 쓰지 않는다 — 주소는 응답 그대로(명세 89)
/* eslint-disable @next/next/no-img-element */
import { Package } from "lucide-react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { AspectRatio } from "./AspectRatio.js";
import { usePhotoLoad } from "./use-photo.js";
/** 틀 안을 채우는 것 — img 또는 자리표시(넘김 · 관리가 같이 쓴다) */
export function PhotoFill({ alt, fit = "contain", fallbackIcon, fallbackText, loading = "lazy", isPriority = false, load, imgRef, }) {
    if (load.state === "none" || load.state === "failed")
        return (_jsxs("span", { className: "kui-photo-fallback", "data-slot": "photo-fallback", children: [_jsx("span", { className: "kui-photo-icon", "aria-hidden": "true", children: fallbackIcon ?? _jsx(Package, { strokeWidth: 1.2 }) }), fallbackText && _jsx("span", { className: "kui-photo-text", children: fallbackText })] }));
    return (_jsx("img", { ref: imgRef, src: load.url ?? undefined, alt: alt, className: "kui-photo-img", "data-fit": fit, loading: isPriority ? "eager" : loading, fetchPriority: isPriority ? "high" : undefined, decoding: "async", draggable: false, onLoad: load.onLoad, onError: load.onError }));
}
/** 틀의 접근성 — 장식은 숨기고, 실패는 「{alt} — 불러오지 못했습니다」 그림 하나 */
export function photoA11y(state, alt, failed) {
    if (!alt)
        return { "aria-hidden": true };
    if (state === "failed")
        return { role: "img", "aria-label": failed(alt) };
    if (state === "none")
        return { role: "img", "aria-label": alt };
    return {};
}
export function Photo({ src = null, alt, ratio = "1:1", fit = "contain", fallbackIcon, fallbackText, loading = "lazy", isPriority = false, ...rest }) {
    const copy = useCopy();
    const [load, imgRef] = usePhotoLoad(src);
    return (_jsx(AspectRatio, { ...domProps(rest), "data-slot": "photo", "data-photo": load.state, ratio: ratio, radius: "photo", ...photoA11y(load.state, alt, copy.photo.failed), children: _jsx(PhotoFill, { alt: alt, fit: fit, fallbackIcon: fallbackIcon, fallbackText: fallbackText, loading: loading, isPriority: isPriority, load: load, imgRef: imgRef }) }));
}
