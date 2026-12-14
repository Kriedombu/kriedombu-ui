// 셸 템플릿 데모(D10 ④) — 컴포넌트 페이지(/parts/<slug>)은 이미 main 안이라 셸 템플릿(main을 그림)을 그 위치에 그리면 main이 둘이 된다.
// 그래서 셸 템플릿 셋은 이 주소(main 없는 루트 레이아웃 바로 아래)에서 그리고, 컴포넌트 페이지는 이 주소를 iframe으로 보인다
// admin-frame의 접힘 기억(결정 161 G2)은 앱이 맡음 — 이 서버 쪽이 쿠키를 읽어 첫 렌더부터 그 너비로 전달한다(쓰기는 데모의 onRailChange)
import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { FrameDemo } from "./frame-demo"
import {
  FRAME_BODIES,
  FRAME_CURRENTS,
  FRAME_RAIL_COOKIE,
  FRAME_SHELLS,
  FRAME_SLUGS,
  type FrameQuery,
  type FrameSlug,
  FRAME_SET,
} from "./slugs"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `템플릿 데모 ${slug}` }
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
    bottom: (["bar", "two", "app"] as const).find((v) => v === one("bottom")),
    body: FRAME_BODIES.find((v) => v === one("body")),
    shell: FRAME_SHELLS.find((v) => v === one("shell")),
    current: FRAME_CURRENTS.find((v) => v === one("current")),
    open: (["settings", "drawer"] as const).find((v) => v === one("open")),
    set: {
      theme: FRAME_SET.theme.find((v) => v === one("theme")),
      density: FRAME_SET.density.find((v) => v === one("density")),
      radius: FRAME_SET.radius.find((v) => v === one("radius")),
    },
  }
  const rail =
    slug === "admin-frame" &&
    (await cookies()).get(FRAME_RAIL_COOKIE)?.value === "rail"
  return <FrameDemo slug={slug as FrameSlug} q={q} rail={rail} />
}
