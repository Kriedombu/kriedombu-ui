// 84 금액 · 묶음 글(명세 60의 84) — 금액 글은 앱이 만든다(price.won). 취소선으로 값을 나타내지 않는다
// 원본: 웹 components/product/product-card.tsx:64-99 · format.ts:5-13 · 데모 데모.jsx:183 · 복원-A 50r
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"

export type PriceProps = DomProps & {
  /** 금액 글(「14,500원」) — 품절 · 손님 글도 앱이 여기에 */
  value: ReactNode
  /** 금액 위 라벨(보조 텍스트 — 강조색 아님, 11A) */
  label?: ReactNode
  /** 묶음 · 부가세 글 */
  note?: ReactNode
  /** md 카드 · lg 상세 */
  size?: "md" | "lg"
  /** 보조를 늘 다음 줄에 — 카드끼리 값 줄이 맞는다 */
  isStacked?: boolean
}

export function Price({
  value,
  label,
  note,
  size = "md",
  isStacked = false,
  ...rest
}: PriceProps) {
  return (
    <p
      {...domProps(rest, "price")}
      // Chromium은 flex <p>를 접근성 트리에서 빼 이웃 글과 한 줄로 붙는다 — 역할을 적어 문단으로 남긴다(결정 194)
      role="paragraph"
      data-size={size}
      data-stacked={isStacked ? "" : undefined}
      className="kui-price"
    >
      {label != null && (
        <>
          <span className="kui-price-label">{label}</span>
          <SrGap />
        </>
      )}
      <span className="kui-price-value">{value}</span>
      {note != null && (
        <>
          <SrGap /> <span className="kui-price-note">{note}</span>
        </>
      )}
    </p>
  )
}
