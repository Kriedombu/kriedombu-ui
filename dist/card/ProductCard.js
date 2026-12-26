"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 50 ProductCard — 상품 카드(명세 40의 50 · 05 40-4 · 40-5 · 40-6)
// 사진과 품목 정보는 링크 하나, 값 · 배지 · 동작은 링크 밖. 배지는 사진 안 오른쪽 위 · 모두 바탕 있는 티켓 —
//   69 StatusBadge는 제 톤, 글만 전달한 표시는 무채 티켓(card.css)
// variant 둘 — 둘 다 옅은 테두리(separator · --kui-card-r · 바탕 surface · 올림은 선이 border).
//   flush 사진은 위 끝까지 · 안쪽 여백은 글 쪽만(기본 — 「테두리 · 안 여백 없음」에 가장 가까움: 사진이 카드 너비를 다 쓰고 글 줄의 위치가 그대로)
//   inset 안쪽 여백 둘레 · 사진도 안쪽. 94 CardGrid 안에서는 그리드의 cardVariant를 따른다(그리드 틈이 variant와 함께 정해짐)
// 원본: 대런 웹 components/product/product-card.tsx:129-217 · 데모 복원-A:133-162
// 사진은 89 Photo(장식 — alt="", 없거나 받지 못하면 자리 표시자) · 값은 앱이 넣는 84 Price(설명은 카드가 늘 다음 줄에)
// 웹 보일러플레이트 ItemCard에서 가져옴: photo 대신 이미지 영역 media(아무 그림 — 89 시드 색 플레이스홀더 등) · 위 글 eyebrow · 설명 description(두 줄) ·
//   가로 형태 orientation="horizontal"(그림 열 96 왼쪽 · 글 오른쪽 · 두 형태 모두 안쪽 여백 둘레 — flush의 「사진 위 끝까지」는 세로에서만)
//   세로 이미지 영역은 템플릿 · 가로는 두 열(그림 열 · 글 열 — 글 열 위 링크 글 · 아래 값 영역)
// 이미지 영역 비율(계산은 product-ratio.ts): 그리드 하나가 정함 — 94 CardGrid photoRatio(기본 1:1 · PhotoRatio 일곱) · 그리드 밖 카드는 ratio.
//   세로 이미지 영역은 사진 · media 모두 그 비율이고 카드 너비를 다 씀(세로로 긴 2:3 · 3:4도 — 길면 그리드 size로 카드 너비를 줄임). 넣은 그림의 제 비율이 다르면 이미지 영역이 이김 · 개발 경고.
//   가로 형태는 그리드 비율을 따르지 않음 — media는 안 그림 비율 그대로 · 사진 종류는 카드 제 비율(근거: Shopify Dawn 섹션 image_ratio · Carbon AspectRatio 열거형 기본 1x1)
// 배지 위치(웹 보일러플레이트에서 가로 형태 배지가 eyebrow를 가림): 사진 위에 겹치는 것은 세로 형태의 photo(글 없는 상품 사진)일 때만.
//   media(무엇이 그려질지 카드가 모름 — 시드 색 플레이스홀더의 제목 등)와 가로 형태(그림 열 96 — 배지가 그림 너비를 거의 다 씀)은 그림 밖 값 영역의 값 다음 줄 —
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
    // 방향 — 그리드 → 카드 → vertical
    const { orientation, warning: orientationWarning } = useCardOrientation("ProductCard", ownOrientation);
    // 이미지 영역 비율 — 세로는 그리드 → 카드 → 1:1 · 가로는 카드 → 1:1
    const ratioIn = {
        orientation,
        grid: useGridPhotoRatio(),
        card: ratio,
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
        // 세로 이미지 영역에 넣은 그림의 제 비율(안 이미지 영역 110 · 89의 data-ratio)이 이미지 영역과 다르면 — 이미지 영역이 이김(card.css)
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
        console.warn(`ProductCard: variant 「${variant}」가 그리드 variant 「${fromGrid}」와 다릅니다 — 그리드 안에서는 CardGrid cardVariant로 고릅니다(그리드 틈이 variant를 따름)`);
    const shape = variant ?? fromGrid ?? "flush";
    const Heading = `h${headingLevel}`;
    // 사진 위 겹침은 세로 photo만 — 나머지는 값 영역(값 다음 줄)
    const badgesAt = orientation === "vertical" && photo ? "photo" : "buy";
    return (_jsxs("article", { ...domProps(rest, "product-card"), "data-variant": shape, "data-orientation": orientation, "data-badges-at": badgesAt, "data-ratio": frame, className: "kui-product", children: [eyebrow && _jsx("span", { className: "kui-sr-only", children: eyebrow }), _jsxs(AppLink, { href: href, "aria-describedby": badges ? badgeId : undefined, className: "kui-product-link", "data-slot": "product-link", children: [photo ? (_jsx(Photo, { src: photo.src, alt: "", ratio: frame, fit: photo.fit, loading: photo.loading, isPriority: photo.isPriority, fallbackIcon: photo.fallbackIcon })) : (_jsx("div", { ref: mediaRef, className: "kui-product-media", "data-slot": "product-media", "aria-hidden": "true", children: media })), _jsxs("div", { className: "kui-product-info", children: [eyebrow && (_jsx("span", { className: "kui-product-eyebrow", "aria-hidden": "true", children: eyebrow })), code && (_jsx("span", { className: "kui-product-sub", "aria-hidden": "true", children: code })), _jsx(Heading, { className: "kui-product-name", children: _jsx(Truncate, { lines: 2, isFocusable: false, children: name }) }), spec && (_jsx("span", { className: "kui-product-sub", "aria-hidden": "true", children: spec })), description && (_jsx("span", { className: "kui-product-desc", "aria-hidden": "true", children: description }))] })] }), _jsxs("div", { className: "kui-product-buy", "data-slot": "product-buy", children: [price && _jsx("div", { className: "kui-product-price", children: price }), _jsx("div", { id: badgeId, className: "kui-product-badges", children: withGaps(badges) }), action] })] }));
}
