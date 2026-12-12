"use client"

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  CopyProvider,
  LeaveGuard,
  NavProgress,
  ThemeConfigProvider,
  Toaster,
} from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"
import { THEME_CONFIG } from "@/lib/theme-config"

/** 내비게이션 진행 바와 토스트 영역 — 앱 루트에 하나씩. 데모는 ?look=pill로 어드민 형태를 본다 */
function Root() {
  const pathname = usePathname()
  const query = useSearchParams()
  return (
    <>
      <NavProgress currentKey={`${pathname}?${query}`} />
      <Toaster look={query.get("look") === "pill" ? "pill" : "card"} />
    </>
  )
}

/** 어드민의 글(lib/copy/common.ts:84) */
const ADMIN_LEAVE = {
  title: "이 화면을 떠나시겠습니까?",
  body: "저장하지 않은 내용이 있습니다.",
  stay: "계속 작성",
  go: "나가기",
}
/** 이탈 확인(61) — 앱 루트에 하나. 데모는 ?copy=admin으로 글을 오버라이드한 것을 본다 */
function Leave() {
  const router = useRouter()
  const navigate = useCallback(
    (href: string, mode: "push" | "replace") => router[mode](href),
    [router]
  )
  const isAdmin = useSearchParams().get("copy") === "admin"
  return (
    <CopyProvider copy={isAdmin ? { leave: ADMIN_LEAVE } : {}}>
      <LeaveGuard navigate={navigate} />
    </CopyProvider>
  )
}

/**
 * 루트까지 던짐(오류 화면 테스트 /screens/fail · 결정 198 ④ E3) — 데모 버튼이 보낸 사건을 받아 다음 그림에서 던진다.
 * 루트 레이아웃 안이라 루트 세그먼트 error.tsx가 잡지 못하고 global-error.tsx가 문서 전체를 그린다
 */
function GlobalBoom() {
  const [boom, setBoom] = useState(false)
  useEffect(() => {
    const on = () => setBoom(true)
    window.addEventListener("kui-global-boom", on)
    return () => window.removeEventListener("kui-global-boom", on)
  }, [])
  if (boom) throw new Error("데모 — 루트까지 실패(오류 화면 테스트)")
  return null
}

const noSubscribe = () => () => {}
/**
 * 하이드레이션 후 표시 — 하이드레이션의 커밋 · 효과가 끝나고 react-aria useIsSSR(useSyncExternalStore 서버 값 true → 클라 false)가 바뀐
 * 다음 그림의 효과에서 html에 data-kui-hydrated를 찍는다. 같은 패턴의 저장소라 react-aria 컴포넌트와 한 번에 바뀌고, 효과는 그 그림의
 * 레이아웃 효과(펼침 useDisclosure가 모션을 준비하는 자리) 뒤에 돈다. 테스트(tests/lib.mjs hydratedPage)이 이것을 기다린다 —
 * main의 __react 키는 렌더 단계에 붙어 그 틈(webkit 약 50ms)에 누르면 펼침이 모션 없이 열렸다(W2 D2 51 · 2026-12-01)
 */
function HydratedMark() {
  const client = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  )
  useEffect(() => {
    if (client) document.documentElement.setAttribute("data-kui-hydrated", "")
  }, [client])
  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextRouter>
      <ThemeConfigProvider config={THEME_CONFIG}>
        <HydratedMark />
        <GlobalBoom />
        {children}
        <RouteAnnouncer />
        <Suspense fallback={null}>
          <Leave />
          <Root />
        </Suspense>
      </ThemeConfigProvider>
    </NextRouter>
  )
}
