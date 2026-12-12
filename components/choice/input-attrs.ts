import { useLayoutEffect, useRef } from "react"

/**
 * 감춘 입력(체크 · 라디오)에 속성을 적는다 — react-aria는 입력에 aria-label류만 넘긴다.
 * isTarget은 첫 오류 포커스 자리(20의 0-5), isBlocked는 포커스는 받되 선택할 수 없는 칸(05 10-14)
 */
export function useInputAttrs({
  isTarget = false,
  isBlocked = false,
}: {
  isTarget?: boolean
  isBlocked?: boolean
}) {
  const ref = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.toggleAttribute("data-focus-target", isTarget)
    if (isBlocked) el.setAttribute("aria-disabled", "true")
    else el.removeAttribute("aria-disabled")
  }, [isTarget, isBlocked])
  return ref
}
