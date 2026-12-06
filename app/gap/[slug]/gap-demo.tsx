"use client"

import { G1 } from "./g1"
import { G14 } from "./g14"
import { G2 } from "./g2"
import { G3 } from "./g3"
import { G4 } from "./g4"
import { G5 } from "./g5"
import { G6 } from "./g6"
import { G7 } from "./g7"
import { G8 } from "./g8"
import { G9 } from "./g9"
import { G10 } from "./g10"
import { G11 } from "./g11"
import { G12 } from "./g12"
import type { GapQuery, GapSlug } from "./slugs"

const DEMOS = {
  g1: G1,
  g2: G2,
  g14: G14,
  g3: G3,
  g4: G4,
  g5: G5,
  g6: G6,
  g7: G7,
  g8: G8,
  g9: G9,
  g10: G10,
  g11: G11,
  g12: G12,
} satisfies Record<GapSlug, (p: { q: GapQuery }) => React.ReactNode>

export function GapDemo({ slug, q }: { slug: GapSlug; q: GapQuery }) {
  const Demo = DEMOS[slug]
  return <Demo q={q} />
}
