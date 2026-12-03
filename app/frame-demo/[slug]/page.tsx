// 셸 틀 견본(D10 ④) — 부품 쪽(/parts/<slug>)은 이미 main 안이라 셸 틀(main을 그림)을 그 자리에 그리면 main이 둘이 된다.
// 그래서 셸 틀 셋은 이 주소(main 없는 뿌리 레이아웃 바로 아래)에서 그리고, 부품 쪽은 이 주소를 iframe으로 보인다
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { FrameDemo } from "./frame-demo"
import { FRAME_SLUGS, type FrameSlug } from "./slugs"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `틀 견본 ${slug}` }
}

export default async function FrameDemoPage({ params }: Props) {
  const { slug } = await params
  if (!FRAME_SLUGS.includes(slug as FrameSlug)) notFound()
  return <FrameDemo slug={slug as FrameSlug} />
}
