"use client"

// 경로가 바뀔 때만 맨 위에서 시작한다 — 조건 바꾸기는 그대로, 뒤로 · 앞으로는 브라우저가 기억한 자리(명세 107 · 어드민 shell/scroll-top.tsx)
// 뒤로 · 앞으로 표시는 그 popstate가 닿은 경로로 적고, 그린 경로와 같을 때만 쓴다 — 경로가 바뀌지 않는 popstate(해시 뒤로 · 그림 전에
// 되돌아온 뒤로)의 표시가 남아 다음 링크 이동이 맨 위로 가지 않았다(스팀덱 맞추기 같은 꼴 훑기 2026-12-03)
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

/** location.pathname은 퍼센트 인코딩 · usePathname은 풀린 글일 수 있다 — 같은 꼴로 */
const plain = (p: string) => {
  try {
    return decodeURI(p)
  } catch {
    return p
  }
}

export function ScrollTop() {
  const pathname = usePathname()
  const popped = useRef<string | null>(null)
  const first = useRef(true)
  useEffect(() => {
    const on = () => {
      popped.current = plain(location.pathname)
    }
    addEventListener("popstate", on)
    return () => removeEventListener("popstate", on)
  }, [])
  useEffect(() => {
    const pop = popped.current
    popped.current = null
    if (first.current) {
      first.current = false
      return
    }
    if (pop === plain(pathname)) return
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
  }, [pathname])
  return null
}
