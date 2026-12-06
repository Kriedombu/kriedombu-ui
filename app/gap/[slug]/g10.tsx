"use client"

// G10 ProductCard 그림 비율 후보(docs/빈틈-G-조사.md G10 절 「판정 항목과 그리는 법」) — 자리만 잡아 둔 것. 후보 그림은 이 파일에 그린다
import { OverviewPage, PlainFrame } from "kriedombu-ui"

import type { GapQuery } from "./slugs"

export function G10({ q }: { q: GapQuery }) {
  void q
  return (
    <PlainFrame>
      <OverviewPage header={{ title: "G10 ProductCard 그림 비율" }}>
        {null}
      </OverviewPage>
    </PlainFrame>
  )
}
