"use client"

// 50 ProductCard — 상품 카드(명세 40의 50 · 05 40-4 · 40-5 · 40-6)
// 사진과 품목 정보는 링크 하나, 값 · 배지 · 동작은 링크 밖. 테두리 · 바탕 · 안 여백 없음(판정 2A)
// 원본: 대런 웹 components/product/product-card.tsx:129-217 · 견본 되살림-A:133-162
// 사진: 89 Photo가 아직 없어 같은 약속(비율 틀 · contain · 없거나 받지 못하면 자리표시)의 <img> 자리를 둔다 — 89가 닫히면 바꾼다
import { Package } from "lucide-react"
import { useId, useState, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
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
  /** 값 묶음 또는 손님 · 승인 전 안내 */
  price?: ReactNode
  /** 값 아래(수량 칸 등) — 링크 밖 */
  action?: ReactNode
}

/** 사진 자리 — 없거나 받지 못하면 자리표시(깨진 그림을 보이지 않는다) */
function Thumb({ photo }: { photo: ProductPhoto }) {
  // 실패는 주소마다 — 주소가 바뀌면 다시 시도한다
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const src = photo.src || null
  const state = !src ? "none" : failedSrc === src ? "failed" : "ok"
  // 붙기 전에 난 오류 — 받았는데 폭이 0
  const img = (el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth === 0 && src) setFailedSrc(src)
  }
  return (
    <div
      className="kui-product-photo"
      data-ratio={photo.ratio ?? "1:1"}
      data-photo={state}
      aria-hidden="true"
    >
      {state === "ok" ? (
        // eslint-disable-next-line @next/next/no-img-element -- 주소는 응답 그대로(89 Photo와 같은 약속)
        <img
          ref={img}
          src={src ?? undefined}
          alt=""
          data-fit={photo.fit ?? "contain"}
          loading={photo.isPriority ? "eager" : (photo.loading ?? "lazy")}
          fetchPriority={photo.isPriority ? "high" : undefined}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        (photo.fallbackIcon ?? <Package />)
      )}
    </div>
  )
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
        <Thumb photo={photo} />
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
        {/* 배지가 없어도 한 줄 자리를 지킨다 — 같은 줄 카드의 값 줄이 맞게(견본:32) */}
        <div id={badgeId} className="kui-product-badges">
          {badges}
        </div>
        {price && <div className="kui-product-price">{price}</div>}
        {action}
      </div>
    </article>
  )
}
