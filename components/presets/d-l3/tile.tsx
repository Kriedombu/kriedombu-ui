// D-L3 칸 둘 — 공용 ItemCard(제목 링크가 칸 전체를 덮는다)를 칸마다 classNames로
// CoverTile 근거: 도서관 잎 D-L3 4열 격자(components/sian/d-l3/book-tile.tsx) — 큰 그림 + 오른쪽 위 초록 배지 ·
//   작은 위 줄 · 굵은 제목 · 오른쪽 짧은 수(평점 자리 → 할 수 있는 수)
// RailCard 근거: 같은 시안 「최근 본 것」 줄 — 흰 카드 안 그림 + 가운데 굵은 제목 + 작은 줄
import { CheckIcon } from "lucide-react"

import { ItemCard } from "@/components/kit/item-card"
import { CoverPlaceholder } from "@/components/kit/placeholder"

import type { TileModel } from "../types"

export function CoverTile({
  tile,
  headingLevel = "h3",
  className,
}: {
  tile: TileModel
  headingLevel?: "h2" | "h3"
  className?: string
}) {
  return (
    <ItemCard
      href={tile.href}
      title={tile.title}
      headingLevel={headingLevel}
      variant="transparent"
      media={
        <div className="relative">
          <CoverPlaceholder
            title={tile.cover.title}
            sub={tile.cover.sub}
            seed={tile.cover.seed}
            className="transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
          />
          {tile.status.open && (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-(--badge) py-1 pr-2.5 pl-2 text-xs font-semibold text-(--badge-foreground) shadow-sm">
              <CheckIcon aria-hidden className="size-3.5" />
              {tile.status.short}
            </span>
          )}
        </div>
      }
      eyebrow={<span className="line-clamp-1">{tile.eyebrow}</span>}
      meta={
        <>
          <span aria-hidden>{tile.count.text}</span>
          <span className="sr-only">{tile.count.label}</span>
        </>
      }
      className={className ?? "gap-3 p-0"}
      classNames={{
        body: "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-0.5",
        eyebrow: "col-span-2 text-xs text-muted",
        title: "line-clamp-2 text-base font-semibold md:line-clamp-1",
        meta: "pt-0.5 text-xs whitespace-nowrap tabular-nums",
      }}
    />
  )
}

export function RailCard({ tile }: { tile: TileModel }) {
  return (
    <ItemCard
      href={tile.href}
      title={tile.title}
      media={
        <CoverPlaceholder
          title={tile.cover.title}
          sub={tile.cover.sub}
          seed={tile.cover.seed}
        />
      }
      meta={tile.eyebrow}
      className="h-full items-center gap-2 p-2.5 pb-4 text-center"
      classNames={{
        body: "items-center gap-1",
        title: "text-sm font-semibold",
        meta: "line-clamp-1 text-xs",
      }}
    />
  )
}
