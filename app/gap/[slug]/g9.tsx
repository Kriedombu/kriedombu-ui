"use client"

// G9 dateText 꼴 후보(docs/빈틈-G-조사.md G9 절 「판정 항목과 그리는 법」) — 자리만 잡아 둔 것. 후보 그림은 이 파일에 그린다
import { OverviewPage, PlainFrame } from "kriedombu-ui"

import type { GapQuery } from "./slugs"

export function G9({ q }: { q: GapQuery }) {
  void q
  return (
    <PlainFrame>
      <OverviewPage header={{ title: "G9 dateText 꼴" }}>{null}</OverviewPage>
    </PlainFrame>
  )
}
