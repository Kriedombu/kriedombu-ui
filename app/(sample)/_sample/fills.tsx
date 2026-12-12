"use client"

// 그림이 없는 상태를 채우는 기본 형태(05 60·70-22 · 23) — 로딩 71 · 오류 68(+ 다시 시도 9) · 권한 없음 · 손님은 4A(68 page)
import { useEffect, useRef, useTransition, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import {
  ButtonLink,
  ErrorState,
  RetryButton,
  SkeletonGroup,
} from "kriedombu-ui"

import { copy } from "@/lib/screens/copy"

/** 화면을 서버에서 다시 받는 약속 — 다시 받기가 끝나면 풀린다(9 RetryButton이 끝까지 처리 중) */
export function useRefresh() {
  const router = useRouter()
  const [isPending, start] = useTransition()
  const waiters = useRef<(() => void)[]>([])
  useEffect(() => {
    if (isPending) return
    const w = waiters.current
    waiters.current = []
    w.forEach((f) => f())
  }, [isPending])
  return () =>
    new Promise<void>((resolve) => {
      waiters.current.push(resolve)
      start(() => router.refresh())
    })
}

/** 오류 — 패널 안이면 block, 화면 전체면 page(4A) */
export function ErrorFill({
  title = copy.fill.errorTitle,
  description = copy.fill.errorText,
  variant = "block",
  level,
  code,
  secondary,
  focusTitle,
}: {
  title?: string
  description?: string
  variant?: "page" | "block"
  level?: 1 | 2 | 3 | 4
  code?: number
  /** 보조 버튼(왼쪽) — 주요 액션 다시 시도는 오른쪽(규칙 12 · 05 10-10) */
  secondary?: ReactNode
  /** 들어오면 제목에 포커스(안내 한 페이지 — 05 정한 것 34) */
  focusTitle?: boolean
}) {
  const refresh = useRefresh()
  return (
    <ErrorState
      variant={variant}
      level={level}
      code={code}
      focusTitle={focusTitle}
      title={title}
      description={description}
      actions={
        <>
          {secondary}
          <RetryButton variant="primary" onRetry={refresh} />
        </>
      }
    />
  )
}

/** 권한 없음 — 4A(셸 안 최소 420) · 보조 왼쪽 · 주 오른쪽 */
export function ForbiddenFill({ home }: { home: string }) {
  return (
    <ErrorState
      variant="page"
      inShell
      code={403}
      title={copy.fill.forbiddenTitle}
      description={copy.fill.forbiddenText}
      actions={<ButtonLink href={home}>{copy.fill.home}</ButtonLink>}
    />
  )
}

/** 손님 — 로그인이 필요한 화면(셸 안 최소 420). 로그인 뒤 돌아올 주소를 전달한다 */
export function GuestFill({ next }: { next: string }) {
  return (
    <ErrorState
      variant="page"
      inShell
      title={copy.fill.guestTitle}
      description={copy.fill.guestText}
      actions={
        <ButtonLink href={`/screens/login?next=${encodeURIComponent(next)}`}>
          {copy.fill.login}
        </ButtonLink>
      }
    />
  )
}

/** 로딩 — 읽는 글 하나, 조각은 화면이 고른다 */
export function LoadingFill({
  label = copy.fill.loading,
  children,
}: {
  label?: string
  children: ReactNode
}) {
  return (
    <SkeletonGroup data-testid="loading" label={label}>
      {children}
    </SkeletonGroup>
  )
}
