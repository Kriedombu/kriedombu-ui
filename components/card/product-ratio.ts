// 50 ProductCard 그림 템플릿 비율을 고르는 계산(결정 161 G10 — 판정 G10-1 … G10-6). 렌더와 테스트(scripts/product-ratio.test.mjs)이 같은 계산을 쓴다
// 형만 import한다 — Node가 바로 읽는다(형 지우기)
//   G10-1 그리드 하나가 정함 — 94 CardGrid photoRatio(컨텍스트) · 그리드 밖 카드는 카드 ratio. 그리드 안에서 카드가 다르게 적으면 그리드가 이기고 개발 경고
//   G10-3 아무도 적지 않으면 1:1(Shopify Dawn 카드 기본 square · 결정 116)
//   G10-5 세로 템플릿에 넣은 그림(media)의 제 비율이 템플릿과 다르면 템플릿이 이기고(그림이 템플릿을 채움) 개발 경고
//   G10-6 가로 형태는 그리드 비율을 따르지 않음 — media는 안 그림 비율 그대로 · 사진 종류는 카드 제 비율
import type { PhotoRatio } from "../photo/AspectRatio.tsx"

export type RatioInput = {
  orientation: "vertical" | "horizontal"
  /** 그리드가 준 비율 — 그리드 밖이면 null */
  grid: PhotoRatio | null
  /** 카드 ratio */
  card?: PhotoRatio
}

/** 그림 템플릿 비율 — 세로는 그리드 → 카드 → 1:1, 가로는 카드 → 1:1(그리드를 따르지 않음) */
export function frameRatio({
  orientation,
  grid,
  card,
}: RatioInput): PhotoRatio {
  const own = card
  if (orientation === "vertical") return grid ?? own ?? "1:1"
  return own ?? "1:1"
}

/** 그리드 안 세로 카드가 그리드와 다른 비율을 적었을 때의 개발 경고 — 없으면 null */
export function gridRatioWarning({
  orientation,
  grid,
  card,
}: RatioInput): string | null {
  const own = card
  if (orientation !== "vertical" || !grid || !own || own === grid) return null
  return `ProductCard: 비율 「${own}」이 그리드 비율 「${grid}」과 다릅니다 — 그리드 안에서는 CardGrid photoRatio로 고릅니다(그리드가 이김 · 한 그리드에 비율 하나)`
}

/** 세로 템플릿에 넣은 그림의 제 비율이 템플릿과 다를 때의 개발 경고 — 없으면 null. inner는 안 비율 템플릿(110 · 89)의 data-ratio */
export function mediaRatioWarning(
  frame: PhotoRatio,
  inner: string | null | undefined
): string | null {
  if (!inner || inner === "fill" || inner === frame) return null
  return `ProductCard: 넣은 그림(media)의 비율 「${inner}」이 그림 템플릿 비율 「${frame}」과 다릅니다 — 템플릿이 이깁니다(그림이 템플릿을 채움 · 사진은 fit대로). 그림 비율을 템플릿에 맞추거나 CardGrid photoRatio(그리드 밖은 카드 ratio)로 템플릿을 고릅니다`
}
