/** 모든 부품이 뿌리에 넘기는 것 — 모양을 덮는 className · style은 받지 않는다(명세 00-공통 1 · 2) */
export type DomProps = {
  id?: string
} & {
  [K in `data-${string}`]?: string | number | boolean | undefined
} & {
  [K in `aria-${string}`]?: string | number | boolean | undefined
}

/** id · data-* · aria-*만 골라 낸다 */
export function domProps(props: object): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(props))
    if (k === "id" || k.startsWith("data-") || k.startsWith("aria-")) out[k] = v
  return out
}
