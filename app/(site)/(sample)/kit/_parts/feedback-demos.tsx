"use client"

// 견본 /kit/feedback의 클라이언트 조각 — 알림 단추 · 제자리 페이지 이동(템플릿 전용)
import { useState } from "react"
import { Button, Pagination, toast } from "@heroui/react"

import { sampleItems } from "@/lib/sample/kit"

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onPress={() =>
          toast.success("저장했어요", {
            description: "저장함에서 다시 볼 수 있어요.",
          })
        }
      >
        성공 알림
      </Button>
      <Button
        variant="outline"
        onPress={() =>
          toast.danger("보내지 못했어요", {
            description: "잠시 뒤 다시 시도해 주세요.",
          })
        }
      >
        오류 알림
      </Button>
      <Button
        variant="outline"
        onPress={() =>
          toast.promise(new Promise((r) => setTimeout(r, 1500)), {
            loading: "보내는 중…",
            success: "보냈어요",
            error: "보내지 못했어요",
          })
        }
      >
        처리 중 → 결과
      </Button>
    </div>
  )
}

const SIZE = 3
const rows = sampleItems.slice(0, 9)

/** 제자리 페이지 이동 — 주소에 남기지 않아도 되는 곳(서랍 · 대화 상자 · 접힌 칸 안)의 짧은 목록. 주소에 남길 목록은 링크 쪽 번호(PageLinks) */
export function InPlacePagination() {
  const [page, setPage] = useState(1)
  const pages = Math.ceil(rows.length / SIZE)
  const from = (page - 1) * SIZE
  return (
    <div className="flex flex-col gap-4">
      <ol
        start={from + 1}
        aria-live="polite"
        className="flex list-decimal flex-col gap-1 pl-6 text-sm"
      >
        {rows.slice(from, from + SIZE).map((r) => (
          <li key={r.id}>{r.title}</li>
        ))}
      </ol>
      <Pagination aria-label="제자리 페이지 이동">
        <Pagination.Summary>
          {rows.length}개 중 {from + 1}–{Math.min(from + SIZE, rows.length)}
        </Pagination.Summary>
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.Previous
              isDisabled={page === 1}
              onPress={() => setPage((p) => p - 1)}
            >
              <Pagination.PreviousIcon />
              이전
            </Pagination.Previous>
          </Pagination.Item>
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Pagination.Item key={p}>
              <Pagination.Link
                isActive={p === page}
                aria-label={`${p}페이지`}
                onPress={() => setPage(p)}
              >
                {p}
              </Pagination.Link>
            </Pagination.Item>
          ))}
          <Pagination.Item>
            <Pagination.Next
              isDisabled={page === pages}
              onPress={() => setPage((p) => p + 1)}
            >
              다음
              <Pagination.NextIcon />
            </Pagination.Next>
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>
    </div>
  )
}
