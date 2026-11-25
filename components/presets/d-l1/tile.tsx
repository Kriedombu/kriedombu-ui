// D-L1 칸 — 흰 카드(그림 · 제목 · 강조색 보조 줄) + 카드 아래 할 수 있는가 칩. 목록에서는 칩 아래 묶음 점 줄
// 근거: 도서관 잎 D-L1 「표지 줄」(components/sian/d-l1/book-tile.tsx) — 카드 아래 초록 칩 / 회색 칩
// 카드 전체 누르기 · 포커스 고리는 공용 ItemCard(제목 링크가 카드를 덮는다), 그림은 공용 CoverPlaceholder
import { ItemCard } from "@/components/kit/item-card"
import { CoverPlaceholder } from "@/components/kit/placeholder"
import { cn } from "@/lib/utils"

import { FactDots, StatusTag } from "../parts"
import type { TileModel } from "../types"

export function CardTile({
  tile,
  headingLevel = "h3",
  showFacts = false,
  className,
}: {
  tile: TileModel
  headingLevel?: "h2" | "h3"
  /** 칩 아래 묶음마다 할 수 있는가(목록) */
  showFacts?: boolean
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <ItemCard
        href={tile.href}
        title={tile.title}
        headingLevel={headingLevel}
        media={
          <CoverPlaceholder
            title={tile.cover.title}
            sub={tile.cover.sub}
            seed={tile.cover.seed}
            className="shadow-md transition-transform group-hover:-translate-y-1 motion-reduce:transition-none"
          />
        }
        meta={<span className="text-link">{tile.eyebrow}</span>}
        className="items-center gap-0 px-5 pt-6 pb-5 text-center"
        classNames={{
          media: "mb-4 w-[64%]",
          body: "w-full items-center gap-1",
          title: "line-clamp-2 font-medium md:line-clamp-1",
          meta: "line-clamp-1",
        }}
      />
      <StatusTag status={tile.status} />
      {showFacts && (
        <FactDots
          facts={tile.facts}
          className="justify-center text-xs text-muted"
        />
      )}
    </div>
  )
}
