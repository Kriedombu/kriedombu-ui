"use client"

// 상태 강제(검토 모드)의 명령 결과 — 거절 · 성공 · 성공 + 경고를 「처음부터 그 결과」로 보이려고 붙은 뒤 그 폼을 한 번 낸다.
// 실제 흐름(useSave → POST + x-kui-state → 목의 결과 → 구역 안 알림 · 토스트)을 그대로 지난다. ?state=가 없으면(일반 빌드 포함) 그리지 않는다
import { useEffect, useRef } from "react"

export function AutoSubmit({ selector }: { selector: string }) {
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    const t = setTimeout(() => {
      document.querySelector<HTMLFormElement>(selector)?.requestSubmit()
    }, 0)
    return () => clearTimeout(t)
  }, [selector])
  return null
}
