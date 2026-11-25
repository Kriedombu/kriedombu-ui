import type { Metadata } from "next"
import Link from "next/link"
import { EmptyState, buttonVariants } from "@heroui/react"

import { ItemCard } from "@/components/kit/item-card"
import { CoverPlaceholder } from "@/components/kit/placeholder"
import { UndoList } from "@/components/kit/undo-list"
import { sampleItems } from "@/lib/sample/kit"
import { cn } from "@/lib/utils"

import { KitPage, KitSection } from "../_parts/kit-page"
import { Eyebrow, Meta } from "../_parts/sample-bits"

export const metadata: Metadata = { title: "삭제 + 실행 취소 — 부품 견본" }

// 견본 — 삭제 + 실행 취소 목록(backlog 24 · B11). 화면 상태만 — 새로고침하면 처음으로
export default function UndoListSamplePage() {
  return (
    <KitPage
      title="삭제 + 실행 취소"
      lead="줄마다 삭제. 삭제하면 목록 위 알림 줄에 「실행 취소」가 남는다(다음 삭제까지 — 몇 초 뒤 사라지는 알림이 아니다). 실행 취소하면 원래 자리로."
      source="backlog 24 · B11"
    >
      <KitSection
        title="저장한 항목"
        note="삭제하면 포커스가 다음 줄의 삭제 단추로, 다 삭제하면 실행 취소 단추로 간다. 견본은 화면 상태만 바꾼다(새로고침하면 원래대로)."
      >
        <UndoList
          label="저장한 항목"
          items={sampleItems.slice(0, 5).map((item) => ({
            id: item.id,
            label: item.title,
            content: (
              <ItemCard
                layout="horizontal"
                variant="transparent"
                href={`/kit/card/${item.id}`}
                title={item.title}
                media={<CoverPlaceholder seed={item.id} title={item.title} />}
                eyebrow={<Eyebrow item={item} />}
                meta={<Meta item={item} />}
                className="p-0"
                classNames={{ media: "w-14 sm:w-16" }}
              />
            ),
          }))}
          empty={
            <EmptyState className="flex flex-col items-start gap-3 rounded-(--card-radius) border border-dashed border-border p-6">
              <p className="text-base font-semibold text-foreground">
                저장한 항목이 없어요
              </p>
              <Link
                href="/kit/card"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" })
                )}
              >
                카드 견본 보기
              </Link>
            </EmptyState>
          }
        />
      </KitSection>
    </KitPage>
  )
}
