/** 모든 컴포넌트가 루트에 전달하는 것 — 모양을 오버라이드하는 className · style은 받지 않는다(명세 00-공통 1 · 2) */
export type DomProps = {
  id?: string
} & {
  [K in `data-${string}`]?: string | number | boolean | undefined
} & {
  [K in `aria-${string}`]?: string | number | boolean | undefined
}

/**
 * id · data-* · aria-*만 골라 낸다. slot은 컴포넌트의 슬롯 이름(data-slot) — 받은 data-slot이 있으면 그것이 앞선다.
 * 컴포넌트는 data-slot을 요소에 따로 적지 않고 여기로 준다: 받은 것을 펼친 뒤에 적으면 전달한 이름이 조용히 사라진다
 * (66 CommandResult가 RetryButton에 전달한 command-retry — D8 후속 · 검사 check:slots). HeroUI도 같은 순서(제 이름 → 받은 속성)
 */
export function domProps(
  props: object,
  slot?: string
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (slot !== undefined) out["data-slot"] = slot
  for (const [k, v] of Object.entries(props))
    if (k === "id" || k.startsWith("data-") || k.startsWith("aria-"))
      if (!(k === "data-slot" && v === undefined)) out[k] = v
  return out
}
