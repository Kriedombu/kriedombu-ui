"use client"

// 뒤로 · 앞으로로 돌아온 화면을 서버에서 다시 받는다(명세 103 · 대런 웹 site/back-forward-refresh.tsx 그대로)
// Next 16의 popstate 처리가 캐시에 있는 화면을 같은 일(task) 안에서 그린다 — 「방금 이 화면을 그렸나」를 보고 부른다. 판을 올리면 다시 잰다
import { useEffect, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

/** 화면 열쇠 — 경로 + 정리한 질의(location · useSearchParams의 인코딩 차이를 없앤다) */
function pageKey(pathname: string, search: string) {
  const q = new URLSearchParams(search).toString()
  return q ? `${pathname}?${q}` : pathname
}

export function BackForwardRefresh() {
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  /** 이번 일(task)에 막 그린 화면 — 다음 일에서 지운다 */
  const fresh = useRef<string | null>(null)

  useEffect(() => {
    const onPop = () => {
      const target = pageKey(location.pathname, location.search)
      if (fresh.current !== target) return
      fresh.current = null
      router.refresh()
    }
    // 다른 사이트에서 돌아와 bfcache로 살아난 화면도 새로 받는다(05 60-19)
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) router.refresh()
    }
    window.addEventListener("popstate", onPop)
    window.addEventListener("pageshow", onShow)
    return () => {
      window.removeEventListener("popstate", onPop)
      window.removeEventListener("pageshow", onShow)
    }
  }, [router])

  useEffect(() => {
    const now = pageKey(pathname, search)
    fresh.current = now
    const t = setTimeout(() => {
      if (fresh.current === now) fresh.current = null
    }, 0)
    return () => clearTimeout(t)
  }, [pathname, search])

  return null
}
