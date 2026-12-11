"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 50 ProductCard — 상품 카드(명세 40의 50 · 05 40-4 · 40-5 · 40-6)
// 사진과 품목 정보는 링크 하나, 값 · 배지 · 동작은 링크 밖. 배지는 사진 안 오른쪽 위(W2 판정 2) · 모두 바탕 있는 티켓 —
//   69 StatusBadge는 제 톤, 글만 넘긴 표시는 무채 티켓(card.css · W2 D2 50)
// 꼴 둘(W2 판정 4-3) — 둘 다 옅은 테두리(separator · --kui-card-r · 바탕 surface · 올림은 선이 border).
//   flush 사진은 위 끝까지 · 안쪽 여백은 글 쪽만(기본 — 판정 2A의 「테두리 · 안 여백 없음」에 가장 가까움: 사진이 카드 폭을 다 쓰고 글 줄의 자리가 그대로)
//   inset 안쪽 여백 둘레 · 사진도 안쪽. 94 CardGrid 안에서는 격자의 cardVariant를 따른다(격자 틈이 꼴과 함께 정해짐)
// 원본: 대런 웹 components/product/product-card.tsx:129-217 · 견본 되살림-A:133-162
// 사진은 89 Photo(장식 — alt="", 없거나 받지 못하면 자리표시) · 값은 앱이 넣는 84 Price(풀이는 카드가 늘 다음 줄에)
// D9(결정 115 — 웹 보일러플레이트 ItemCard): photo 대신 그림 자리 media(아무 그림 — 89 시드 색 표지 등) · 위 글 eyebrow · 설명 description(두 줄) ·
//   가로 꼴 orientation="horizontal"(그림 칸 96 왼쪽 · 글 오른쪽 · 두 꼴 모두 안쪽 여백 둘레 — flush의 「사진 위 끝까지」는 세로에서만)
//   세로 그림 자리는 틀 · 가로는 두 열(그림 열 · 글 열 — 글 열 위 링크 글 · 아래 값 구역)(D9 사용자 판정 2026-12-02)
// 그림 틀 비율(결정 161 G10 — 셈은 product-ratio.ts): 격자 하나가 정함 — 94 CardGrid photoRatio(기본 1:1 · PhotoRatio 여섯) · 격자 밖 카드는 ratio.
//   세로 틀은 사진 · media 모두 그 비율이고 카드 폭을 다 씀(세로로 긴 2:3 · 3:4도 — 길면 격자 size로 카드 폭을 줄임). 넣은 그림의 제 비율이 다르면 틀이 이김 · 개발 경고.
//   가로 꼴은 격자 비율을 따르지 않음 — media는 안 그림 비율 그대로 · 사진 갈래는 카드 제 비율(근거: Shopify Dawn 구역 image_ratio · Carbon AspectRatio 열거형 기본 1x1)
// 배지 자리(D10 ① — 웹 보일러플레이트에서 가로 꼴 배지가 표지 글을 가림): 사진 위에 겹치는 것은 세로 꼴의 photo(글 없는 상품 사진)일 때만(W2 판정 2).
//   media(무엇이 그려질지 카드가 모름 — 시드 색 표지의 제목 등)와 가로 꼴(그림 열 96 — 배지가 그림 폭을 거의 다 씀)은 그림 밖 값 구역의 값 다음 줄 —
//   값 줄의 y는 배지 유무와 상관없이 같다(UC-50-08). 근거: Carbon · Polaris는 상태 표시를 카드 글 쪽에 둠 · Material 「글이 있는 그림 위 글은 대비를 보장해야 함」
import { useEffect, useId, useRef } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { domProps } from "../core/dom-props.js";
import { withGaps } from "../core/sr-gap.js";
import { Photo } from "../photo/Photo.js";
import { Truncate } from "../text/Truncate.js";
import { useCardOrientation, useGridCardVariant, useGridPhotoRatio, } from "./card-variant.js";
import { frameRatio, gridRatioWarning, mediaRatioWarning, } from "./product-ratio.js";
export function ProductCard({ href, name, headingLevel = 3, photo, media, eyebrow, description, code, spec, badges, price, action, variant, ratio, orientation: ownOrientation, ...rest }) {
    const badgeId = useId();
    const fromGrid = useGridCardVariant();
    // 방향(결정 162 G21) — 격자 → 카드 → vertical
    const { orientation, warning: orientationWarning } = useCardOrientation("ProductCard", ownOrientation);
    // 그림 틀 비율(결정 161 G10) — 세로는 격자 → 카드 → 1:1 · 가로는 카드 → 1:1
    const ratioIn = {
        orientation,
        grid: useGridPhotoRatio(),
        card: ratio,
        legacy: photo?.ratio,
    };
    const frame = frameRatio(ratioIn);
    const gridWarning = gridRatioWarning(ratioIn);
    const mediaRef = useRef(null);
    const vertical = orientation === "vertical";
    useEffect(() => {
        if (process.env.NODE_ENV === "production")
            return;
        if (gridWarning)
            console.warn(gridWarning);
        if (orientationWarning)
            console.warn(orientationWarning);
        // 세로 틀에 넣은 그림의 제 비율(안 비율 틀 110 · 89의 data-ratio)이 틀과 다르면 — 틀이 이김(card.css)
        if (!vertical)
            return;
        const inner = mediaRef.current
            ?.querySelector(":scope > .kui-aspect")
            ?.getAttribute("data-ratio");
        const w = mediaRatioWarning(frame, inner);
        if (w)
            console.warn(w);
    }, [gridWarning, orientationWarning, vertical, frame]);
    if (process.env.NODE_ENV !== "production" &&
        variant &&
        fromGrid &&
        variant !== fromGrid)
        console.warn(`ProductCard: 꼴 「${variant}」이 격자 꼴 「${fromGrid}」과 다릅니다 — 격자 안에서는 CardGrid cardVariant로 고릅니다(격자 틈이 꼴을 따름)`);
    const shape = variant ?? fromGrid ?? "flush";
    const Heading = `h${headingLevel}`;
    // 사진 위 겹침은 세로 photo만 — 나머지는 값 구역(값 다음 줄)
    const badgesAt = orientation === "vertical" && photo ? "photo" : "buy";
    return (_jsxs("article", { ...domProps(rest, "product-card"), "data-variant": shape, "data-orientation": orientation, "data-badges-at": badgesAt, "data-ratio": frame, className: "kui-product", children: [eyebrow && _jsx("span", { className: "kui-sr-only", children: eyebrow }), _jsxs(AppLink, { href: href, "aria-label": name, "aria-describedby": badges ? badgeId : undefined, className: "kui-product-link", "data-slot": "product-link", children: [photo ? (_jsx(Photo, { src: photo.src, alt: "", ratio: frame, fit: photo.fit, loading: photo.loading, isPriority: photo.isPriority, fallbackIcon: photo.fallbackIcon })) : (_jsx("div", { ref: mediaRef, className: "kui-product-media", "data-slot": "product-media", children: media })), _jsxs("div", { className: "kui-product-info", children: [eyebrow && _jsx("span", { className: "kui-product-eyebrow", children: eyebrow }), code && _jsx("span", { className: "kui-product-sub", children: code }), _jsx(Heading, { className: "kui-product-name", children: _jsx(Truncate, { lines: 2, isFocusable: false, children: name }) }), spec && _jsx("span", { className: "kui-product-sub", children: spec }), description && (_jsx("span", { className: "kui-product-desc", children: description }))] })] }), _jsxs("div", { className: "kui-product-buy", "data-slot": "product-buy", children: [price && _jsx("div", { className: "kui-product-price", children: price }), _jsx("div", { id: badgeId, className: "kui-product-badges", children: withGaps(badges) }), action] })] }));
}
