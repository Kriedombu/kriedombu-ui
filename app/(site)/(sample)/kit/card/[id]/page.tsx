import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CoverPlaceholder } from "@/components/kit/placeholder"
import {
  categoryName,
  formatSampleDate,
  placeName,
  sampleItems,
} from "@/lib/sample/kit"

import { KitPage } from "../../_parts/kit-page"
import { Applied, StatusChip } from "../../_parts/sample-bits"

// 견본 — 카드를 누르면 오는 상세(템플릿 전용). 표지형 자리표시가 목록과 같은 색(같은 seed)인지 본다
type Params = Promise<{ id: string }>

const find = (id: string) => sampleItems.find((s) => s.id === id)

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const item = find((await params).id)
  return { title: item ? `${item.title} — 카드 상세 견본` : "없는 항목" }
}

export default async function CardDetailSamplePage({
  params,
}: {
  params: Params
}) {
  const item = find((await params).id)
  if (!item) notFound()
  return (
    <KitPage
      title={item.title}
      lead="카드를 누르면 오는 상세 견본. 목록의 표지형 자리표시와 같은 색이다(seed = 항목 id)."
      source="backlog 16 · B7 · B15"
    >
      <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
        <CoverPlaceholder
          seed={item.id}
          title={item.title}
          sub={placeName(item.place)}
          className="max-w-64"
        />
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-[6rem_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted">상태</dt>
            <dd>
              <StatusChip item={item} />
            </dd>
            <dt className="text-muted">분류</dt>
            <dd>{categoryName(item.category)}</dd>
            <dt className="text-muted">날짜</dt>
            <dd>{formatSampleDate(item.date)}</dd>
            <dt className="text-muted">위치</dt>
            <dd>{placeName(item.place)}</dd>
          </dl>
          <Applied item={item} className="max-w-sm" />
          <p className="max-w-2xl">{item.summary}</p>
          <Link
            href="/kit/card"
            className="self-start text-link underline underline-offset-4"
          >
            카드 견본으로
          </Link>
        </div>
      </div>
    </KitPage>
  )
}
