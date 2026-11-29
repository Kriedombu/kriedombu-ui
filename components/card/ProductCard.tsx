"use client"

// 50 ProductCard — 상품 카드(명세 40의 50 · 05 40-4 · 40-5 · 40-6)
// 사진과 품목 정보는 링크 하나, 값 · 배지 · 동작은 링크 밖. 테두리 · 바탕 · 안 여백 없음(판정 2A). 배지는 사진 안 오른쪽 위(W2 판정 2)
// 원본: 대런 웹 components/product/product-card.tsx:129-217 · 견본 되살림-A:133-162
// 사진은 89 Photo(장식 — alt="", 없거나 받지 못하면 자리표시) · 값은 앱이 넣는 84 Price(풀이는 카드가 늘 다음 줄에)
import { useId, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Photo } from "../photo/Photo.tsx"
import { Truncate } from "../text/Truncate.tsx"
import type { HeadingLevel } from "./Panel.tsx"

export type ProductPhoto = {
  src?: string | null
  /** 1:1 · 4:5 — 한 화면에서 하나만 */
  ratio?: "1:1" | "4:5"
  fit?: "contain" | "cover"
  /** 첫 줄만 eager */
  loading?: "lazy" | "eager"
  /** 가장 큰 첫 그림만 */
  isPriority?: boolean
  /** 앱의 분류 그림 */
  fallbackIcon?: ReactNode
}

export type ProductCardProps = DomProps & {
  href: string
  /** 상품 이름 = 링크의 읽는 이름 */
  name: string
  headingLevel?: HeadingLevel
  /** 장식 사진(alt="") */
  photo: ProductPhoto
  code?: ReactNode
  spec?: ReactNode
  /** 재고 배지 · 신상품 · 반품 불가 — 값 구역(링크 밖), 링크의 설명으로 이어진다(05 40-5) */
  badges?: ReactNode
  /** 값 묶음(84 Price) 또는 손님 · 승인 전 안내 */
  price?: ReactNode
  /** 값 아래(수량 칸 등) — 링크 밖 */
  action?: ReactNode
}

export function ProductCard({
  href,
  name,
  headingLevel = 3,
  photo,
  code,
  spec,
  badges,
  price,
  action,
  ...rest
}: ProductCardProps) {
  const badgeId = useId()
  const Heading = `h${headingLevel}` as const
  return (
    <article
      {...domProps(rest)}
      data-slot="product-card"
      className="kui-product"
    >
      <AppLink
        href={href}
        aria-label={name}
        aria-describedby={badges ? badgeId : undefined}
        className="kui-product-link"
        data-slot="product-link"
      >
        <Photo
          src={photo.src}
          alt=""
          ratio={photo.ratio}
          fit={photo.fit}
          loading={photo.loading}
          isPriority={photo.isPriority}
          fallbackIcon={photo.fallbackIcon}
        />
        <div className="kui-product-info">
          {code && <span className="kui-product-sub">{code}</span>}
          <Heading className="kui-product-name">
            <Truncate lines={2} isFocusable={false}>
              {name}
            </Truncate>
          </Heading>
          {spec && <span className="kui-product-sub">{spec}</span>}
        </div>
      </AppLink>
      <div className="kui-product-buy" data-slot="product-buy">
        {/* 배지는 링크 밖(값 구역 · 링크의 설명)이고 사진 안 오른쪽 위에 세로로 쌓인다. 누름을 받지 않아 눌러도 상품으로 간다(W2 판정 2) */}
        <div id={badgeId} className="kui-product-badges">
          {badges}
        </div>
        {price && <div className="kui-product-price">{price}</div>}
        {action}
      </div>
    </article>
  )
}
