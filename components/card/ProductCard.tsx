"use client"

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
// 이미지 영역 비율(계산은 product-ratio.ts): 그리드 하나가 정함 — 94 CardGrid photoRatio(기본 1:1 · PhotoRatio 여섯) · 그리드 밖 카드는 ratio.
//   세로 이미지 영역은 사진 · media 모두 그 비율이고 카드 너비를 다 씀(세로로 긴 2:3 · 3:4도 — 길면 그리드 size로 카드 너비를 줄임). 넣은 그림의 제 비율이 다르면 이미지 영역이 이김 · 개발 경고.
//   가로 형태는 그리드 비율을 따르지 않음 — media는 안 그림 비율 그대로 · 사진 종류는 카드 제 비율(근거: Shopify Dawn 섹션 image_ratio · Carbon AspectRatio 열거형 기본 1x1)
// 배지 위치(웹 보일러플레이트에서 가로 형태 배지가 eyebrow를 가림): 사진 위에 겹치는 것은 세로 형태의 photo(글 없는 상품 사진)일 때만.
//   media(무엇이 그려질지 카드가 모름 — 시드 색 플레이스홀더의 제목 등)와 가로 형태(그림 열 96 — 배지가 그림 너비를 거의 다 씀)은 그림 밖 값 영역의 값 다음 줄 —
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
  fit?: "contain" | "cover"
  /** 첫 행만 eager */
  loading?: "lazy" | "eager"
  /** 가장 큰 첫 렌더만 */
  isPriority?: boolean
  /** 앱의 분류 그림 */
  fallbackIcon?: ReactNode
}

/** 그림 — 상품 사진(photo)이나 아무 이미지 영역(media) 가운데 하나 */
export type ProductCardMedia =
  | {
      /** 장식 사진(alt="") */
      photo: ProductPhoto
      media?: never
    }
  | {
      /** 이미지 영역(89 시드 색 플레이스홀더 · 아무 그림) — 장식이면 그 안에서 alt="" */
      media: ReactNode
      photo?: never
    }

export type ProductCardProps = DomProps &
  ProductCardMedia & {
    href: string
    /** 상품 이름 = 링크의 읽는 이름 */
    name: string
    headingLevel?: HeadingLevel
    /** 이름 위 짧은 글(분류 · 상태 칩) — 링크 영역 */
    eyebrow?: ReactNode
    /** 규격 아래 설명 — 두 줄까지 · 링크 영역 */
    description?: ReactNode
    code?: ReactNode
    spec?: ReactNode
    /** 재고 배지 · 신상품 · 반품 불가 — 값 영역(링크 밖), 링크의 설명으로 이어진다(05 40-5). 모두 티켓으로 그린다(글만 전달하면 무채 티켓).
     *  세로 형태 photo는 사진 안 오른쪽 위, media · 가로 형태는 값 다음 줄(그림 위 글을 가리지 않게) */
    badges?: ReactNode
    /** 값 그룹(84 Price) 또는 손님 · 승인 전 안내 */
    price?: ReactNode
    /** 값 아래(수량 필드 등) — 링크 밖 */
    action?: ReactNode
    /** variant — flush 사진 위 끝까지(기본) · inset 안쪽 여백 둘레. 94 CardGrid 안에서는 적지 않는다(그리드 cardVariant를 따름) */
    variant?: ProductCardVariant
    /** 이미지 영역 비율(사진 · media 모두 · 기본 1:1) — 그리드 밖 카드만 적는다. 94 CardGrid 안에서는 그리드 photoRatio가 정한다(다르게 적으면 그리드가 이김 · 개발 경고).
     *  가로 형태는 사진 종류만 이 비율(media는 안 그림 비율 그대로) */
    ratio?: PhotoRatio
    /** vertical 그림 위 · 글 아래(기본) · horizontal 그림 왼쪽 · 글 오른쪽(리스트) — 그리드 밖 카드만 적는다. 94 CardGrid 안에서는 그리드 orientation이 정한다(다르게 적으면 그리드가 이김 · 개발 경고) */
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
  // 방향 — 그리드 → 카드 → vertical
  const { orientation, warning: orientationWarning } = useCardOrientation(
    "ProductCard",
    ownOrientation
  )
  // 이미지 영역 비율 — 세로는 그리드 → 카드 → 1:1 · 가로는 카드 → 1:1
  const ratioIn = {
    orientation,
    grid: useGridPhotoRatio(),
    card: ratio,
  }
  const frame = frameRatio(ratioIn)
  const gridWarning = gridRatioWarning(ratioIn)
  const mediaRef = useRef<HTMLDivElement>(null)
  const vertical = orientation === "vertical"
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (gridWarning) console.warn(gridWarning)
    if (orientationWarning) console.warn(orientationWarning)
    // 세로 이미지 영역에 넣은 그림의 제 비율(안 이미지 영역 110 · 89의 data-ratio)이 이미지 영역과 다르면 — 이미지 영역이 이김(card.css)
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
      `ProductCard: variant 「${variant}」가 그리드 variant 「${fromGrid}」와 다릅니다 — 그리드 안에서는 CardGrid cardVariant로 고릅니다(그리드 틈이 variant를 따름)`
    )
  const shape = variant ?? fromGrid ?? "flush"
  const Heading = `h${headingLevel}` as const
  // 사진 위 겹침은 세로 photo만 — 나머지는 값 영역(값 다음 줄)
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
      {/* eyebrow는 링크 앞에 한 번 — 링크 이름은 상품 이름만이라(05 40-5) 그 안의 eyebrow가 읽히지 않았다 */}
      {eyebrow && <span className="kui-sr-only">{eyebrow}</span>}
      {/* 링크 이름 = 안의 제목(상품 이름) — aria-label로 덮지 않는다. 덮으면 이름이 보이는 글(위 글 · 코드 · 규격 · 설명)을 담지 못해
          WCAG 2.5.3 · axe label-content-name-mismatch에 걸린다. 그 글들은 aria-hidden이라 이름은 그대로 상품 이름만(05 40-5) */}
      <AppLink
        href={href}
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
            aria-hidden="true"
          >
            {media}
          </div>
        )}
        <div className="kui-product-info">
          {eyebrow && (
            <span className="kui-product-eyebrow" aria-hidden="true">
              {eyebrow}
            </span>
          )}
          {code && (
            <span className="kui-product-sub" aria-hidden="true">
              {code}
            </span>
          )}
          <Heading className="kui-product-name">
            <Truncate lines={2} isFocusable={false}>
              {name}
            </Truncate>
          </Heading>
          {spec && (
            <span className="kui-product-sub" aria-hidden="true">
              {spec}
            </span>
          )}
          {description && (
            <span className="kui-product-desc" aria-hidden="true">
              {description}
            </span>
          )}
        </div>
      </AppLink>
      <div className="kui-product-buy" data-slot="product-buy">
        {price && <div className="kui-product-price">{price}</div>}
        {/* 배지는 링크 밖(값 영역 · 링크의 설명). 세로 photo는 사진 안 오른쪽 위에 세로로 쌓이고 클릭을 받지 않아 눌러도 상품으로 간다 ·
            그 밖은 값 다음 줄에 가로로 */}
        <div id={badgeId} className="kui-product-badges">
          {withGaps(badges)}
        </div>
        {action}
      </div>
    </article>
  )
}
