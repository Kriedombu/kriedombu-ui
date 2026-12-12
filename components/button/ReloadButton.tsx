"use client"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Button } from "./Button.tsx"

export type ReloadButtonProps = DomProps & {
  /** md 버튼 높이 · sm 얇은 버튼 — 결과 창(66)은 sm(RetryButton과 같은 위치 · 같은 크기 — 결정 161 G11-5) */
  size?: "md" | "sm"
}

/**
 * 화면 새로고침 — 지금 주소(질의 · 조각 그대로)의 문서를 다시 연다(window.location.reload() — JS 번들 · 클라이언트 상태도 새로).
 * 동작이라 버튼다 — 링크로 그리지 않는다(Carbon Link 「Do not use links for actions」 · WAI-ARIA APG Button · 결정 161 G11-1 · 2).
 * 글 「화면 새로고침」 · 테두리 스타일 · 하는 일은 시스템이 정한다(G11-4 · 5). 서버 화면만 다시 받을 때는 router.refresh(useListQuery · BackForwardRefresh)
 */
export function ReloadButton({ size = "md", ...rest }: ReloadButtonProps) {
  const copy = useCopy()
  return (
    <Button
      {...domProps(rest, "reload-button")}
      variant="outline"
      size={size}
      onPress={() => window.location.reload()}
    >
      {copy.command.refresh}
    </Button>
  )
}
