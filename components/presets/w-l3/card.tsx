// W-L3 칸 — 가로 카드(작은 그림 왼쪽 · 꼬리표 칩 · 굵은 제목 · 보조 줄 · 묶음 점 줄). 좁은 폭(sm 아래)은 그림을 뺀 글 카드
// 근거: 도서관 잎 W-L3 자료 카드(components/sian/w-l3/parts.tsx)의 칸 구성만 — 요소는 D 계열로 바꿨다(사용자 판정 2026-10-08
//   「W-L3은 레이아웃만 괜찮았고 글꼴 · 요소 디자인이 마음에 안 들었다」): 굵은 검정 테두리 알약 「자세히」 + 딱딱한 아래 그림자 →
//   카드 전체 누르기(공용 ItemCard) · 표시용 제목 글꼴 → Pretendard 굵게 · 알록달록 꼬리표 → 옅은 칩
import { Chip } from "@heroui/react"

import { ItemCard } from "@/components/kit/item-card"
import { CoverPlaceholder } from "@/components/kit/placeholder"

import { FactDots } from "../parts"
import type { TileModel } from "../types"

export function LineCard({
  tile,
  headingLevel = "h3",
}: {
  tile: TileModel
  headingLevel?: "h2" | "h3"
}) {
  return (
    <ItemCard
      href={tile.href}
      title={tile.title}
      headingLevel={headingLevel}
      layout="horizontal"
      media={
        <CoverPlaceholder
          title={tile.cover.title}
          sub={tile.cover.sub}
          seed={tile.cover.seed}
        />
      }
      eyebrow={
        <>
          {tile.tags.map((t) => (
            <Chip key={t} size="sm" variant="soft" color="default">
              {t}
            </Chip>
          ))}
          <Chip
            size="sm"
            variant="soft"
            color={tile.status.open ? "accent" : "default"}
          >
            {tile.status.label}
          </Chip>
        </>
      }
      meta={tile.eyebrow}
      className="h-full gap-4 p-4 sm:p-5"
      classNames={{
        media: "hidden sm:block sm:w-16",
        body: "gap-2",
        title: "text-lg leading-snug font-bold",
      }}
    >
      <FactDots facts={tile.facts} className="pt-1 text-[13px] text-muted" />
    </ItemCard>
  )
}
