// 프리셋 견본 ③ 내 것 — 대장의 variants.me로 고른 변형 + 진행 중 줄마다 취소(공용 되돌릴 수 없는 명령)
// 취소 결과는 목록 위 알림 자리 — 변형이 CommandResultSlot을 두고, 여기서 CommandResultProvider로 감싼다
import { createElement } from "react"
import type { Metadata } from "next"

import { CommandResultProvider } from "@/components/command/command-result"
import type { QueryRecord } from "@/components/kit/list-query"
import { meOf } from "@/components/presets/variants"
import { loadMe } from "@/lib/presets/samples/load"
import { samplePreset } from "@/lib/presets/samples/shell"
import { CancelRequest } from "@/lib/sample/screens/cancel-request"
import { cancelReviewResult } from "@/lib/sample/screens/states"

export const metadata: Metadata = { title: "내 신청" }

export default async function PresetMe({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<QueryRecord>
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const preset = samplePreset(id)
  const { model, active, review } = await loadMe(preset, sp)
  const rows = model.active.rows.map((row, i) => ({
    ...row,
    action: (
      <CancelRequest
        key={`${row.id}:${review ?? ""}`}
        request={active[i]}
        review={
          i === 0
            ? {
                open:
                  review === "cancel-confirm" || review === "cancel-pending",
                pending: review === "cancel-pending",
              }
            : undefined
        }
      />
    ),
  }))
  return (
    <CommandResultProvider
      key={review ?? ""}
      initial={cancelReviewResult(review)}
    >
      {createElement(meOf(preset), {
        model: { ...model, active: { ...model.active, rows } },
      })}
    </CommandResultProvider>
  )
}
