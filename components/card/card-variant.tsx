"use client"

// 50 ProductCard 꼴 · 그림 비율을 94 CardGrid가 안의 카드에 건네는 문맥(W2 판정 4-3 · 결정 161 G10) — 격자가 한 번 고르면 격자 틈 · 카드 꼴 · 세로 그림 틀 비율이 함께 정해진다.
// 화면은 격자에서 고르기만 하고 틈 · 비율을 덮지 않는다. :has()는 쓰지 않는다(00-공통 8)
// 비율은 격자 하나가 하나(Shopify Dawn 구역 설정 image_ratio — 카드마다 같은 값 · 기초 5 「한 화면에서 하나」의 바탕)
import { createContext, useContext, type ReactNode } from "react"

import type { PhotoRatio } from "../photo/AspectRatio.tsx"

/** flush 옅은 테두리 · 사진은 위 끝까지(안쪽 여백은 글 쪽만) · inset 옅은 테두리 · 안쪽 여백 둘레 · 사진도 안쪽 */
export type ProductCardVariant = "flush" | "inset"

const VariantContext = createContext<ProductCardVariant | null>(null)
const RatioContext = createContext<PhotoRatio | null>(null)

/** CardGrid가 칸을 감싼다 — 서버 컴포넌트에서도 그린다 */
export function ProductCardScope({
  variant,
  ratio,
  children,
}: {
  variant: ProductCardVariant | undefined
  ratio: PhotoRatio | undefined
  children: ReactNode
}) {
  return (
    <VariantContext.Provider value={variant ?? null}>
      <RatioContext.Provider value={ratio ?? null}>
        {children}
      </RatioContext.Provider>
    </VariantContext.Provider>
  )
}

/** 격자가 준 꼴 — 격자 밖이거나 격자가 고르지 않았으면 null */
export const useGridCardVariant = () => useContext(VariantContext)

/** 격자가 준 세로 그림 틀 비율 — 격자 밖이면 null */
export const useGridPhotoRatio = () => useContext(RatioContext)
