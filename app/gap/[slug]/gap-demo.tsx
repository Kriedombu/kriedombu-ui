"use client"

import { G1 } from "./g1"
import { G14 } from "./g14"
import { G2 } from "./g2"
import type { GapQuery, GapSlug } from "./slugs"

export function GapDemo({ slug, q }: { slug: GapSlug; q: GapQuery }) {
  if (slug === "g1") return <G1 q={q} />
  if (slug === "g2") return <G2 q={q} />
  return <G14 q={q} />
}
