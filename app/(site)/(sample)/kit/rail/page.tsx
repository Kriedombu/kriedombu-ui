import type { Metadata } from "next"
import Link from "next/link"
import { buttonVariants } from "@heroui/react"

import { ItemCard } from "@/components/kit/item-card"
import { PhotoPlaceholder } from "@/components/kit/placeholder"
import { Rail } from "@/components/kit/rail"
import { sampleItems } from "@/lib/sample/kit"
import { cn } from "@/lib/utils"

import { KitPage, KitSection } from "../_parts/kit-page"
import { Eyebrow, Meta } from "../_parts/sample-bits"

export const metadata: Metadata = { title: "슬라이드 — 부품 견본" }

// 견본 — 슬라이드(backlog 27 · B37). 카드 줄(한 화면에 여러 장) · 한 장씩(배너). 자동 넘김 없음
const NOTICES = [
  {
    title: "첫째 안내 — 짧은 제목",
    text: "안내 설명 자리. 한두 문장이 들어간다.",
  },
  {
    title: "둘째 안내 — 제목이 조금 긴 경우",
    text: "이전 · 다음 단추 · 점 · 손가락으로 넘긴다.",
  },
  {
    title: "셋째 안내",
    text: "움직임 줄이기를 켜면 미끄러지지 않고 바로 옮긴다.",
  },
  {
    title: "넷째 안내",
    text: "마지막 장에서는 「다음」이 꺼진다(포커스는 남는다).",
  },
]

export default function RailSamplePage() {
  return (
    <KitPage
      title="슬라이드"
      lead="가로 스크롤 스냅 + 이전 · 다음 단추 + 점. 자동으로 넘어가지 않는다. 움직임 줄이기면 바로 옮긴다. 한 화면에 다 들어가면 단추 · 점이 없다."
      source="backlog 27 · B37"
    >
      <KitSection
        title="카드 줄"
        note="한 화면에 여러 장 — 단추는 한 화면씩. 칸 폭은 classNames.item(기본 w-64)."
      >
        <Rail
          title="새 항목"
          headingLevel="h3"
          action={
            <Link
              href="/kit/list"
              className="mr-2 text-sm text-link underline underline-offset-4"
            >
              모두 보기
            </Link>
          }
        >
          {sampleItems.slice(0, 8).map((item) => (
            <ItemCard
              key={item.id}
              headingLevel="h4"
              href={`/kit/card/${item.id}`}
              title={item.title}
              media={<PhotoPlaceholder ratio="16/9" label="" />}
              eyebrow={<Eyebrow item={item} />}
              meta={<Meta item={item} />}
              className="h-full"
            />
          ))}
        </Rail>
      </KitSection>

      <KitSection
        title="한 장씩 — 배너"
        note="classNames.item을 w-full로 — 한 화면에 한 장, 점이 장 수."
      >
        <Rail title="안내" headingLevel="h3" classNames={{ item: "w-full" }}>
          {NOTICES.map((n) => (
            <PhotoPlaceholder
              key={n.title}
              label=""
              className="flex min-h-56 items-end md:min-h-72"
            >
              <div className="flex max-w-xl flex-col items-start gap-2 p-6 text-white md:p-10">
                <h4 className="font-heading text-xl font-bold md:text-2xl">
                  {n.title}
                </h4>
                <p className="text-sm md:text-base">{n.text}</p>
                <Link
                  href="/kit/feedback"
                  className={cn(buttonVariants({ size: "sm" }), "mt-2")}
                >
                  자세히<span className="sr-only"> — {n.title}</span>
                </Link>
              </div>
            </PhotoPlaceholder>
          ))}
        </Rail>
      </KitSection>
    </KitPage>
  )
}
