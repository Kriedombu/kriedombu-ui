"use client"

// 알림(Toast) 자리 — HeroUI Toast.Provider에 한국어 접근 이름을 붙여 둔다 (backlog 20 · B24 · 규칙 4)
// HeroUI 기본 그림은 닫기 단추 이름이 영어(「Close」)라 같은 모양을 다시 짜서 「알림 닫기」로 바꿨다
// 루트 레이아웃(app/layout.tsx)에 한 번 둔다
// 부르는 법: import { toast } from "@heroui/react" → toast.success("주소를 복사했어요", { description: "…" })
// 알림은 몇 초 뒤 사라진다 — 되돌리기처럼 사람이 눌러야 하는 것은 알림이 아니라 화면 안 알림 줄로(components/kit/undo-list.tsx)
import { Spinner, Toast } from "@heroui/react"

export function Toaster({
  placement = "bottom",
}: {
  placement?:
    "top" | "bottom" | "top start" | "top end" | "bottom start" | "bottom end"
}) {
  return (
    <Toast.Provider aria-label="알림" placement={placement}>
      {({ toast }) => {
        const c = toast.content ?? {}
        return (
          <Toast toast={toast} variant={c.variant} placement={placement}>
            {c.indicator === null ? null : (
              <Toast.Indicator variant={c.variant}>
                {c.isLoading ? (
                  <Spinner aria-label="처리하는 중" color="current" size="sm" />
                ) : (
                  c.indicator
                )}
              </Toast.Indicator>
            )}
            <Toast.Content>
              {!!c.title && <Toast.Title>{c.title}</Toast.Title>}
              {!!c.description && (
                <Toast.Description>{c.description}</Toast.Description>
              )}
            </Toast.Content>
            {c.actionProps?.children ? (
              <Toast.ActionButton {...c.actionProps} />
            ) : null}
            <Toast.CloseButton aria-label="알림 닫기" />
          </Toast>
        )
      }}
    </Toast.Provider>
  )
}
