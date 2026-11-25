// 견본 항목을 그리는 작은 조각 — 상태 칩 · 날짜 · 위치 · 신청 현황(템플릿 전용)
import { Chip } from "@heroui/react"

import { MeterBar } from "@/components/kit/meter-bar"
import {
  type SampleItem,
  categoryName,
  formatSampleDate,
  placeName,
  sampleStatusLabel,
} from "@/lib/sample/kit"

const STATUS_COLOR = {
  open: "success",
  soon: "accent",
  closed: "default",
} as const

export function StatusChip({ item }: { item: SampleItem }) {
  return (
    <Chip size="sm" variant="soft" color={STATUS_COLOR[item.status]}>
      {sampleStatusLabel[item.status]}
    </Chip>
  )
}

export function Eyebrow({ item }: { item: SampleItem }) {
  return (
    <>
      <StatusChip item={item} />
      <span className="text-xs text-muted">{categoryName(item.category)}</span>
    </>
  )
}

export function Meta({ item }: { item: SampleItem }) {
  return (
    <>
      {formatSampleDate(item.date)} · {placeName(item.place)}
    </>
  )
}

export function Applied({
  item,
  className,
}: {
  item: SampleItem
  className?: string
}) {
  return (
    <MeterBar
      label="신청 현황"
      value={item.applied}
      max={item.capacity}
      valueLabel={`${item.applied} / ${item.capacity}명`}
      size="sm"
      color={item.applied >= item.capacity ? "danger" : "accent"}
      className={className}
      classNames={{
        label: "text-xs font-normal text-muted",
        output: "text-xs",
      }}
    />
  )
}
