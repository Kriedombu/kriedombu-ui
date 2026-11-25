import type { Metadata } from "next"

import { ItemCard } from "@/components/kit/item-card"
import {
  CoverPlaceholder,
  PhotoPlaceholder,
} from "@/components/kit/placeholder"
import { sampleItems } from "@/lib/sample/kit"

import { NotifyButton } from "../_parts/card-demos"
import { KitPage, KitSection } from "../_parts/kit-page"
import { Applied, Eyebrow, Meta } from "../_parts/sample-bits"

export const metadata: Metadata = { title: "카드 — 부품 견본" }

// 견본 — 카드(backlog 16 · B7 · B15). 카드 어디를 눌러도 제목 링크(상세 /kit/card/<id>)로, 행동 칸 단추는 그 위에서 따로 눌린다
export default function CardSamplePage() {
  return (
    <KitPage
      title="카드"
      lead="제목 링크 하나가 카드 전체를 덮는다(after:inset-0) — 어디를 눌러도 상세로 간다. 행동 칸(단추)은 그 위(z-10)라 따로 눌린다. 제목 수준은 prop(목록 화면 h2 · 섹션 안 h3). 바탕은 HeroUI Card."
      source="backlog 16 · B7 · B15"
    >
      <KitSection
        title="세로 카드 — 격자"
        note="그림 → 상태 · 분류 → 제목 → 날짜 · 위치 → 설명 → 신청 현황 → 행동 칸. 키보드로 제목 링크에 오면 카드 테두리 전체에 고리가 생긴다."
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sampleItems.slice(0, 6).map((item, i) => (
            <li key={item.id}>
              <ItemCard
                href={`/kit/card/${item.id}`}
                title={item.title}
                media={<PhotoPlaceholder ratio="16/9" label="" />}
                eyebrow={<Eyebrow item={item} />}
                meta={<Meta item={item} />}
                description={item.summary}
                actions={
                  i % 2 === 0 ? <NotifyButton title={item.title} /> : undefined
                }
                className="h-full"
              >
                <Applied item={item} className="mt-1" />
              </ItemCard>
            </li>
          ))}
        </ul>
      </KitSection>

      <KitSection
        title="가로 카드 — 줄 목록"
        note='layout="horizontal" — 그림 왼쪽 · 글 오른쪽. 표지형 자리표시는 같은 항목이면 상세에서도 같은 색.'
      >
        <ul className="grid gap-3 lg:grid-cols-2">
          {sampleItems.slice(6, 10).map((item) => (
            <li key={item.id}>
              <ItemCard
                layout="horizontal"
                href={`/kit/card/${item.id}`}
                title={item.title}
                media={
                  <CoverPlaceholder
                    seed={item.id}
                    title={item.title}
                    sub={undefined}
                  />
                }
                eyebrow={<Eyebrow item={item} />}
                meta={<Meta item={item} />}
                actions={<NotifyButton title={item.title} />}
                className="h-full"
              />
            </li>
          ))}
        </ul>
      </KitSection>
    </KitPage>
  )
}
