"use client"

// 68 오류 · 없음 · 권한 — 대런 어드민 error-frame.tsx(page) · problem-body.tsx(block). 메시지 · 스택 · 코드값은 보이지 않는다
// 4A 전체 페이지 안내(70)의 완료 형태도 이 템플릿 — 위 작은 글(overline) · 셸 안 최소 420(inShell — 대런 어드민 result.tsx InlineResult)
import { useEffect, useRef, type ReactNode } from "react"

import { RetryButton } from "../button/RetryButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type ErrorStateProps = DomProps & {
  /** page 전체 페이지 가운데 · block 카드나 셸 안(왼쪽 + 점선 · 바탕 없음 — 놓인 서피스의 바탕) · card는 block 글에 Panel과 같은 서피스(바탕 · 실선 · radius — 패널이 늘어선 페이지에서 패널 한 칸 자리 · EmptyState card와 같음) */
  variant?: "page" | "block" | "card"
  code?: string | number
  /** 제목 — 없으면 code 404 · 403 · 500의 기본 제목, 그 밖이면 기본 문구(errorState.unknown) */
  title?: string
  /** 제목 아래 설명 — 없으면 code 404 · 403 · 500의 기본 설명, 그 밖이면 나오지 않음 */
  description?: string
  /** 뒤로(테두리) → 다시 시도 · 홈으로(주) */
  actions?: ReactNode
  /** 주면 다시 시도(9 RetryButton)를 버튼 그룹 끝에 그린다 — page는 primary 버튼 · block은 테두리. 연달아 누르면 쉬는 시간 */
  onRetry?: () => void | Promise<unknown>
  /** 다시 시도 글 — 기본 retry.label */
  retryLabel?: string
  /** 다시 시도 화살표의 위치 — start 글 앞 · end 글 뒤(9 RetryButton iconPlacement) */
  retryIconPlacement?: "start" | "end"
  level?: 1 | 2 | 3 | 4 | 5 | 6
  /** 나중에 생긴 실패면 role="alert" */
  live?: boolean
  /** 제목 위 작은 글(4A 완료 형태의 「접수번호 A-012」 — --x · muted · tabular-nums). 큰 숫자(code)와 함께 쓰지 않는다 */
  overline?: ReactNode
  /** page를 셸(헤더 · 사이드바) 안에 놓을 때 — 전체 높이 대신 최소 높이 420(70 4A) */
  inShell?: boolean
  /** 덧붙임 — 설명 아래 · 버튼 그룹 위(성공 + 경고의 65 얼럿 · 불러오는 중의 71 등) */
  children?: ReactNode
  /** 그려지면 제목에 포커스(tabIndex -1) — 전체 페이지 안내(05 정한 것 34 「4A는 제목에 포커스」) · 앱 오류 화면(error.tsx · global-error.tsx · not-found.tsx).
   *  그리다 던져 화면이 바뀌면 누른 버튼이 사라져 포커스가 body로 떨어지고 스크린 리더는 말하지 않는다(세 엔진 잼) */
  focusTitle?: boolean
}

export function ErrorState({
  variant = "block",
  code,
  title,
  description,
  actions,
  onRetry,
  retryLabel,
  retryIconPlacement,
  level = variant === "page" ? 1 : 2,
  live = false,
  overline,
  inShell = false,
  children,
  focusTitle = false,
  ...rest
}: ErrorStateProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (focusTitle) titleRef.current?.focus({ preventScroll: true })
  }, [focusTitle])
  const copy = useCopy().errorState
  const key = code === undefined ? undefined : String(code)
  const known =
    key === "404" || key === "403" || key === "500" ? copy[key] : undefined
  const text = description ?? known?.description
  const Title = `h${level}` as const
  return (
    <section
      {...domProps(rest, "error-state")}
      data-variant={variant}
      data-in-shell={variant === "page" && inShell ? "" : undefined}
      role={live ? "alert" : undefined}
      className="kui-error"
    >
      <div className="kui-error-in">
        {key && (
          <p className="kui-error-code" aria-hidden="true">
            {key}
          </p>
        )}
        {overline != null && overline !== false && (
          <p className="kui-error-overline">{overline}</p>
        )}
        <Title
          ref={titleRef}
          className="kui-error-title"
          tabIndex={focusTitle ? -1 : undefined}
        >
          {key && <span className="kui-sr-only">{copy.prefix(key)}</span>}
          {title ?? known?.title ?? copy.unknown}
        </Title>
        {text && <p className="kui-error-text">{text}</p>}
        {children != null && children !== false && (
          <div className="kui-error-more">{children}</div>
        )}
        {(actions || onRetry) && (
          <div className="kui-error-actions">
            {actions}
            {onRetry && (
              <RetryButton
                data-error-retry=""
                variant={variant === "page" ? "primary" : "outline"}
                label={retryLabel}
                iconPlacement={retryIconPlacement}
                onRetry={onRetry}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}
