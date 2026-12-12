// 카드 · 숫자 타일의 타입 — 받지 않는 것을 주면 tsc가 멈춘다(tsc --noEmit이 이 파일도 본다)
// 숫자 타일 글 값(결정 161 · 누락 기능 G8): 값은 숫자 · 짧은 글 · null만 · 글 값에는 단위를 붙이지 않음(꼬리 글은 hint)
import { ProductCard, StatTiles, type StatTile } from "kriedombu-ui"

export const ok: StatTile[] = [
  { id: "a", label: "진행 중", value: 2, unit: "개" },
  { id: "b", label: "값 없음", value: null },
  { id: "c", label: "등급", value: "플러스", hint: "기한 없음" },
]
export const okTiles = <StatTiles label="요약" total={10} tiles={ok} />

export const bad: StatTile[] = [
  // @ts-expect-error 글 값에는 단위가 없다 — 「플러스 등급」 꼬리 글은 hint(G8-4)
  { id: "a", label: "등급", value: "플러스", unit: "등급" },
  // @ts-expect-error 값 슬롯은 노드를 받지 않는다(닫힌 패턴 — G8-1)
  { id: "b", label: "등급", value: <b>플러스</b> },
]

// 상품 카드 그림 비율은 카드 ratio(그리드 안은 CardGrid photoRatio) 하나 — 옛 photo.ratio는 0.8.0에서 제거(결정 161 G10 · 결정 197 ⑥)
export const okRatio = (
  <ProductCard href="/p/1" name="상품" photo={{}} ratio="4:5" />
)
export const badRatio = (
  // @ts-expect-error 옛 photo.ratio — 카드 ratio로
  <ProductCard href="/p/1" name="상품" photo={{ ratio: "4:5" }} />
)
