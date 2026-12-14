"use client"

import { FilterChips } from "kriedombu-ui"

import { partsHref } from "./path"

type State = { layer?: string; group?: string; q?: string }

/** 적용된 조건 칩(결정 206) — 조건마다 그 조건만 뺀 주소 · 전체 해제는 조건 없는 주소. 칩 주소는 함수라 서버 페이지에서 넘기지 못해 여기서 만든다 */
export function PartsChips({
  state,
  labels,
  total,
  allTotal,
}: {
  state: State
  labels: { layer?: string; group?: string }
  total: number
  allTotal: number
}) {
  const items = [
    state.layer && { key: "layer", label: `단계: ${labels.layer}` },
    state.group && { key: "group", label: `그룹: ${labels.group}` },
    state.q && { key: "q", label: `검색: ${state.q}` },
  ].filter((x): x is { key: string; label: string } => Boolean(x))
  if (!items.length) return null
  return (
    <FilterChips
      items={items}
      getRemoveHref={(key) => partsHref({ ...state, [key]: undefined })}
      clearHref={partsHref({})}
      replace={false}
      total={total}
      allTotal={allTotal}
      unit="개"
    />
  )
}
