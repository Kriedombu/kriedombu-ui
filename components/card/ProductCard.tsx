"use client"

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
import { useEffect, useId, useRef, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { withGaps } from "../core/sr-gap.tsx"
import type { PhotoRatio } from "../photo/AspectRatio.tsx"
import { Photo } from "../photo/Photo.tsx"
import { Truncate } from "../text/Truncate.tsx"
import {
  useCardOrientation,
  useGridCardVariant,
  useGridPhotoRatio,
  type ProductCardVariant,
} from "./card-variant.tsx"
import type { HeadingLevel } from "./Panel.tsx"
import {
  frameRatio,
  gridRatioWarning,
  mediaRatioWarning,
} from "./product-ratio.ts"

export type ProductPhoto = {
  src?: string | null
  /** @deprecated 카드 ratio로(94 CardGrid 안에서는 격자 photoRatio — 결정 161 G10). 같은 자리에 쓴다. v0.6에서 걷는다 */
  ratio?: "1:1" | "4:5"
  fit?: "contain" | "cover"
  /** 첫 줄만 eager */
  loading?: "lazy" | "eager"
  /** 가장 큰 첫 그림만 */
  isPriority?: boolean
  /** 앱의 분류 그림 */
  fallbackIcon?: ReactNode
}

/** 그림 — 상품 사진(photo)이나 아무 그림 자리(media) 가운데 하나 */
export type ProductCardMedia =
  | {
      /** 장식 사진(alt="") */
      photo: ProductPhoto
      media?: never
    }
  | {
      /** 그림 자리(89 시드 색 표지 · 아무 그림) — 장식이면 그 안에서 alt="" */
      media: ReactNode
      photo?: never
    }

export type ProductCardProps = DomProps &
  ProductCardMedia & {
    href: string
    /** 상품 이름 = 링크의 읽는 이름 */
    name: string
    headingLevel?: HeadingLevel
    /** 이름 위 짧은 글(분류 · 상태 칩) — 링크 구역 */
    eyebrow?: ReactNode
    /** 규격 아래 설명 — 두 줄까지 · 링크 구역 */
    description?: ReactNode
    code?: ReactNode
    spec?: ReactNode
    /** 재고 배지 · 신상품 · 반품 불가 — 값 구역(링크 밖), 링크의 설명으로 이어진다(05 40-5). 모두 티켓으로 그린다(글만 넘기면 무채 티켓).
     *  세로 꼴 photo는 사진 안 오른쪽 위, media · 가로 꼴은 값 다음 줄(그림 위 글을 가리지 않게 — D10 ①) */
    badges?: ReactNode
    /** 값 묶음(84 Price) 또는 손님 · 승인 전 안내 */
    price?: ReactNode
    /** 값 아래(수량 칸 등) — 링크 밖 */
    action?: ReactNode
    /** 꼴 — flush 사진 위 끝까지(기본) · inset 안쪽 여백 둘레. 94 CardGrid 안에서는 적지 않는다(격자 cardVariant를 따름) */
    variant?: ProductCardVariant
    /** 그림 틀 비율(사진 · media 모두 · 기본 1:1) — 격자 밖 카드만 적는다. 94 CardGrid 안에서는 격자 photoRatio가 정한다(다르게 적으면 격자가 이김 · 개발 경고).
     *  가로 꼴은 사진 갈래만 이 비율(media는 안 그림 비율 그대로) */
    ratio?: PhotoRatio
    /** vertical 그림 위 · 글 아래(기본) · horizontal 그림 왼쪽 · 글 오른쪽(줄 목록) — 격자 밖 카드만 적는다. 94 CardGrid 안에서는 격자 orientation이 정한다(다르게 적으면 격자가 이김 · 개발 경고 — 결정 162 G21) */
    orientation?: "vertical" | "horizontal"
  }

export function ProductCard({
  href,
  name,
  headingLevel = 3,
  photo,
  media,
  eyebrow,
  description,
  code,
  spec,
  badges,
  price,
  action,
  variant,
  ratio,
  orientation: ownOrientation,
  ...rest
}: ProductCardProps) {
  const badgeId = useId()
  const fromGrid = useGridCardVariant()
  // 방향(결정 162 G21) — 격자 → 카드 → vertical
  const { orientation, warning: orientationWarning } = useCardOrientation(
    "ProductCard",
    ownOrientation
  )
  // 그림 틀 비율(결정 161 G10) — 세로는 격자 → 카드 → 1:1 · 가로는 카드 → 1:1
  const ratioIn = {
    orientation,
    grid: useGridPhotoRatio(),
    card: ratio,
    legacy: photo?.ratio,
  }
  const frame = frameRatio(ratioIn)
  const gridWarning = gridRatioWarning(ratioIn)
  const mediaRef = useRef<HTMLDivElement>(null)
  const vertical = orientation === "vertical"
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (gridWarning) console.warn(gridWarning)
    if (orientationWarning) console.warn(orientationWarning)
    // 세로 틀에 넣은 그림의 제 비율(안 비율 틀 110 · 89의 data-ratio)이 틀과 다르면 — 틀이 이김(card.css)
    if (!vertical) return
    const inner = mediaRef.current
      ?.querySelector(":scope > .kui-aspect")
      ?.getAttribute("data-ratio")
    const w = mediaRatioWarning(frame, inner)
    if (w) console.warn(w)
  }, [gridWarning, orientationWarning, vertical, frame])
  if (
    process.env.NODE_ENV !== "production" &&
    variant &&
    fromGrid &&
    variant !== fromGrid
  )
    console.warn(
      `ProductCard: 꼴 「${variant}」이 격자 꼴 「${fromGrid}」과 다릅니다 — 격자 안에서는 CardGrid cardVariant로 고릅니다(격자 틈이 꼴을 따름)`
    )
  const shape = variant ?? fromGrid ?? "flush"
  const Heading = `h${headingLevel}` as const
  // 사진 위 겹침은 세로 photo만 — 나머지는 값 구역(값 다음 줄)
  const badgesAt = orientation === "vertical" && photo ? "photo" : "buy"
  return (
    <article
      {...domProps(rest, "product-card")}
      data-variant={shape}
      data-orientation={orientation}
      data-badges-at={badgesAt}
      data-ratio={frame}
      className="kui-product"
    >
      {/* 표지 글은 링크 앞에 한 번 — 링크 이름은 상품 이름만이라(05 40-5) 그 안의 표지 글이 읽히지 않았다(결정 174 C2) */}
      {eyebrow && <span className="kui-sr-only">{eyebrow}</span>}
      <AppLink
        href={href}
        aria-label={name}
        aria-describedby={badges ? badgeId : undefined}
        className="kui-product-link"
        data-slot="product-link"
      >
        {photo ? (
          <Photo
            src={photo.src}
            alt=""
            ratio={frame}
            fit={photo.fit}
            loading={photo.loading}
            isPriority={photo.isPriority}
            fallbackIcon={photo.fallbackIcon}
          />
        ) : (
          <div
            ref={mediaRef}
            className="kui-product-media"
            data-slot="product-media"
          >
            {media}
          </div>
        )}
        <div className="kui-product-info">
          {eyebrow && <span className="kui-product-eyebrow">{eyebrow}</span>}
          {code && <span className="kui-product-sub">{code}</span>}
          <Heading className="kui-product-name">
            <Truncate lines={2} isFocusable={false}>
              {name}
            </Truncate>
          </Heading>
          {spec && <span className="kui-product-sub">{spec}</span>}
          {description && (
            <span className="kui-product-desc">{description}</span>
          )}
        </div>
      </AppLink>
      <div className="kui-product-buy" data-slot="product-buy">
        {price && <div className="kui-product-price">{price}</div>}
        {/* 배지는 링크 밖(값 구역 · 링크의 설명). 세로 photo는 사진 안 오른쪽 위에 세로로 쌓이고 누름을 받지 않아 눌러도 상품으로 간다(W2 판정 2) ·
            그 밖은 값 다음 줄에 가로로(D10 ①) */}
        <div id={badgeId} className="kui-product-badges">
          {withGaps(badges)}
        </div>
        {action}
      </div>
    </article>
  )
}
