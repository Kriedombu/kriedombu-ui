"use client"

// 빈틈 G20 판정 쪽 — 자리(후보는 다음 커밋 · docs/빈틈-G15-G27-조사.md G20)
import type { GapQuery } from "./slugs"

export function G20({ q }: { q: GapQuery }) {
  void q
  return <p>빈틈 G20 판정 자리</p>
}
