"use client"

// 50 ProductCard 꼴을 94 CardGrid가 안의 카드에 건네는 문맥(W2 판정 4-3) — 격자가 꼴을 한 번 고르면 격자 틈과 카드 꼴이 함께 정해진다.
// 화면은 격자에서 고르기만 하고 틈을 덮지 않는다. :has()는 쓰지 않는다(00-공통 8)
import { createContext, useContext, type ReactNode } from "react"

/** flush 옅은 테두리 · 사진은 위 끝까지(안쪽 여백은 글 쪽만) · inset 옅은 테두리 · 안쪽 여백 둘레 · 사진도 안쪽 */
export type ProductCardVariant = "flush" | "inset"

const VariantContext = createContext<ProductCardVariant | null>(null)

/** CardGrid가 칸을 감싼다 — 서버 컴포넌트에서도 그린다 */
export function ProductCardVariantScope({
  value,
  children,
}: {
  value: ProductCardVariant | undefined
  children: ReactNode
}) {
  return (
    <VariantContext.Provider value={value ?? null}>
      {children}
    </VariantContext.Provider>
  )
}

/** 격자가 준 꼴 — 격자 밖이거나 격자가 고르지 않았으면 null */
export const useGridCardVariant = () => useContext(VariantContext)
