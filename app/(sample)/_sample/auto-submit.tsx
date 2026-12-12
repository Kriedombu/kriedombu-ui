"use client"

// 상태 강제(검토 모드)의 명령 결과 — 거절 · 성공 · 성공 + 경고를 「처음부터 그 결과」로 보이려고 하이드레이션 후 그 폼을 한 번 낸다.
// 실제 흐름(useSave → POST + x-kui-state → 목의 결과 → 영역 안 얼럿 · 토스트)을 그대로 지난다. ?state=가 없으면(일반 빌드 포함) 그리지 않는다
// 한 주소에서 한 번만 — 성공 뒤 새로고침으로 폼이 다시 붙어도 다시 내지 않는다(다시 내면 끝없이 저장한다 — 테스트가 잡음)
import { useEffect } from "react"

const fired = new Set<string>()

export function AutoSubmit({ selector }: { selector: string }) {
  useEffect(() => {
    const key = `${location.pathname}${location.search} ${selector}`
    if (fired.has(key)) return
    const t = setTimeout(() => {
      fired.add(key)
      document.querySelector<HTMLFormElement>(selector)?.requestSubmit()
    }, 0)
    return () => clearTimeout(t)
  }, [selector])
  return null
}
