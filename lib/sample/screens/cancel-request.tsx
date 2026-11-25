"use client"

// 견본 신청 취소 — 공용 「되돌릴 수 없는 명령」에 견본 계약(POST /requests/{id}/cancel)을 잇는다
// 결과는 목록 위 알림 자리(CommandResultSlot)에 — 취소한 줄은 새로 고치면 목록에서 빠진다
// 결과 뒤 router.refresh() — 다만 다시 할 수 있는 실패(연결 끊김 · 5xx) · 401 뒤에는 다시 읽지 않는다(신청 칸과 같다 · backlog 40)
import { useRef } from "react"
import { usePathname, useRouter } from "next/navigation"

import { IrreversibleCommand } from "@/components/command/irreversible-command"
import {
  NETWORK_PROBLEM,
  UNEXPECTED_PROBLEM,
  cancelRequest,
  isRetryable,
} from "@/lib/api/client"
import type { Request } from "@/lib/api/types"
import {
  CANCEL_REJECTED_TITLE,
  cancelRejectionDetail,
  isCancelRejectionCode,
} from "@/lib/api/messages"

import { formatDate } from "./format"
import { optionLabel } from "./labels"

export function CancelRequest({
  request,
  review,
}: {
  request: Request
  review?: { open?: boolean; pending?: boolean }
}) {
  const router = useRouter()
  const here = usePathname()
  // 이번 결과 뒤 서버 화면을 다시 읽을까(위 머리 주석)
  const reread = useRef(true)
  return (
    <IrreversibleCommand
      label="신청 취소"
      accessibleLabel={`${request.item.title} 신청 취소`}
      title="신청을 취소할까요?"
      what={
        <>
          <p className="font-semibold">{request.item.title}</p>
          <p className="text-sm text-muted">
            {request.location.name} · {optionLabel[request.option]}
            {request.endsAt
              ? ` · ${formatDate(request.endsAt)}까지`
              : " · 종료일 없음"}
          </p>
        </>
      }
      irreversible="취소하면 되돌릴 수 없어요. 다시 쓰려면 처음부터 새로 신청해야 해요."
      race="그사이 다른 사람이 이 단위를 먼저 신청할 수 있어요."
      confirmLabel="신청 취소"
      pendingLabel="취소하는 중…"
      onConfirm={async (key) => {
        const r = await cancelRequest(request.id, key)
        reread.current = r.ok || (!isRetryable(r) && r.status !== 401)
        if (r.ok)
          return {
            kind: "success",
            title: "신청을 취소했어요",
            text: `${request.item.title} · ${request.location.name} 신청을 취소했어요. 다시 쓰려면 항목 화면에서 새로 신청해 주세요.`,
          }
        if (isRetryable(r))
          return {
            kind: "error",
            title: CANCEL_REJECTED_TITLE,
            text: r.problem.detail ?? NETWORK_PROBLEM.detail,
            retryable: true,
          }
        // detail이 비었으면 그 거절 코드의 계약 문구, 모르는 코드면 예상 밖 응답의 문구 + 「새로고침」(backlog 41)
        const code = r.problem.code
        const text =
          r.problem.detail ||
          (isCancelRejectionCode(code)
            ? cancelRejectionDetail(code)
            : undefined)
        return {
          kind: "error",
          title: r.problem.title || CANCEL_REJECTED_TITLE,
          text: text ?? UNEXPECTED_PROBLEM.detail,
          action:
            !text || code === UNEXPECTED_PROBLEM.code ? (
              <a
                href={here}
                className="font-semibold text-link underline underline-offset-4"
              >
                새로고침
              </a>
            ) : undefined,
        }
      }}
      onSettled={() => {
        if (reread.current) router.refresh()
      }}
      review={review}
    />
  )
}
