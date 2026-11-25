import type { Metadata } from "next"
import Link from "next/link"

import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/kit/responsive-table"
import {
  type SampleItem,
  categoryName,
  formatSampleDate,
  placeName,
  sampleItems,
} from "@/lib/sample/kit"

import { NotifyButton } from "../_parts/card-demos"
import { KitPage, KitSection } from "../_parts/kit-page"
import { StatusChip } from "../_parts/sample-bits"

export const metadata: Metadata = { title: "표 — 부품 견본" }

// 견본 — 표 → 좁으면 줄 목록(backlog 19 · B14). 768px부터 HeroUI Table, 그 아래는 줄마다 한 칸
const columns: TableColumn<SampleItem>[] = [
  {
    key: "title",
    header: "항목",
    isRowHeader: true,
    cell: (r) => (
      <Link
        href={`/kit/card/${r.id}`}
        className="text-link underline underline-offset-4"
      >
        {r.title}
      </Link>
    ),
  },
  { key: "category", header: "분류", cell: (r) => categoryName(r.category) },
  { key: "place", header: "위치", cell: (r) => placeName(r.place) },
  {
    key: "date",
    header: "날짜",
    cell: (r) => (
      <span className="whitespace-nowrap">{formatSampleDate(r.date)}</span>
    ),
  },
  { key: "status", header: "상태", cell: (r) => <StatusChip item={r} /> },
  {
    key: "applied",
    header: "신청",
    align: "end",
    cell: (r) => (
      <span className="whitespace-nowrap tabular-nums">
        {r.applied} / {r.capacity}명
      </span>
    ),
  },
  {
    key: "action",
    header: <span className="sr-only">알림</span>,
    bareInList: true,
    align: "end",
    cell: (r) => <NotifyButton title={r.title} />,
  },
]

export default function TableSamplePage() {
  return (
    <KitPage
      title="표 → 좁으면 줄 목록"
      lead="넓으면 HeroUI Table, 좁으면 줄마다 한 칸 — 머리 열이 칸 제목, 나머지는 「이름 · 값」, 단추는 칸 아래. 두 벌을 그리고 폭으로 하나만 보인다."
      source="backlog 19 · B14"
    >
      <KitSection
        title="신청 현황 표"
        note="768px부터 표. 360에서 가로 넘침 없이 줄 목록(레이아웃 게이트)."
      >
        <ResponsiveTable
          label="신청 현황"
          columns={columns}
          rows={sampleItems.slice(0, 6)}
          getKey={(r) => r.id}
        />
      </KitSection>
    </KitPage>
  )
}
