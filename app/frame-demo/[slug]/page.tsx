// 셸 틀 견본(D10 ④) — 부품 쪽(/parts/<slug>)은 이미 main 안이라 셸 틀(main을 그림)을 그 자리에 그리면 main이 둘이 된다.
// 그래서 셸 틀 셋은 이 주소(main 없는 뿌리 레이아웃 바로 아래)에서 그리고, 부품 쪽은 이 주소를 iframe으로 보인다
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { FrameDemo } from "./frame-demo"
import {
  FRAME_BODIES,
  FRAME_SHELLS,
  FRAME_SLUGS,
  type FrameQuery,
  type FrameSlug,
} from "./slugs"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `틀 견본 ${slug}` }
}

export default async function FrameDemoPage({ params, searchParams }: Props) {
  const { slug } = await params
  if (!FRAME_SLUGS.includes(slug as FrameSlug)) notFound()
  const raw = await searchParams
  const one = (k: string) => {
    const v = raw[k]
    return Array.isArray(v) ? v[0] : v
  }
  const q: FrameQuery = {
    bottom: (["bar", "two"] as const).find((v) => v === one("bottom")),
    body: FRAME_BODIES.find((v) => v === one("body")),
    shell: FRAME_SHELLS.find((v) => v === one("shell")),
  }
  return <FrameDemo slug={slug as FrameSlug} q={q} />
}
