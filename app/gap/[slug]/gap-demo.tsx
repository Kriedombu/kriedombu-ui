"use client"

import { G15 } from "./g15"
import { G16 } from "./g16"
import { G17 } from "./g17"
import { G18 } from "./g18"
import { G19 } from "./g19"
import { G20 } from "./g20"
import { G21 } from "./g21"
import { G22 } from "./g22"
import { G23 } from "./g23"
import { G24 } from "./g24"
import { G25 } from "./g25"
import { G26 } from "./g26"
import { G27 } from "./g27"
import type { GapQuery, GapSlug } from "./slugs"

const DEMOS = {
  g15: G15,
  g16: G16,
  g17: G17,
  g18: G18,
  g19: G19,
  g20: G20,
  g21: G21,
  g22: G22,
  g23: G23,
  g24: G24,
  g25: G25,
  g26: G26,
  g27: G27,
} satisfies Record<GapSlug, (p: { q: GapQuery }) => React.ReactNode>

export function GapDemo({ slug, q }: { slug: GapSlug; q: GapQuery }) {
  const Demo = DEMOS[slug]
  return <Demo q={q} />
}
