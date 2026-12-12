"use client"

// 상세 · 폼 템플릿의 사이드 영역 자리와 상세 본문 칸 자리(안쪽 도우미 — 내보내지 않음). 따라옴은 칸의 속성이다 — 템플릿이 칸 자리째 따라오게 한다(결정 161 G7-2 · Primer PageLayout.Pane sticky).
//   사이드 영역은 asideSticky(G7), 상세 본문 칸(사진 칸)은 mainSticky(결정 162 G17-1 나 — 따로 더함 · 둘 다 켤 수 있음). 둘 다 같은 잣대 · 같은 위 틈(G17-2 · 3)이고
//   칸마다 따로 잰다 — 짧은 칸은 따라오고 긴 칸은 풀린다(G17-4).
//   두 열일 때만(aside 부모 800 · half 부모 760 — G7-5) 헤더 아래 --sec에 붙는다(G7-3 · templates.css). 한 열은 따라오지 않음(G7-6)
//   칸이 쓸 수 있는 높이보다 길면 따라오지 않는다(G7-4 · 05 40-16). 잣대 = --kui-screen-h − 헤더 − 위 틈(G7-9) — --kui-screen-h가 아래 고정 막대를 이미 뺀 값이라
//   막대가 칸 아래 끝을 덮지 않는다(G7-7 · G14와 한 식). 잣대는 body 맨 위 숨은 막대(높이 = 그 식)로 잰다: 변수가 길이(4rem · 100dvh)라 셈 대신 그려서 재고,
//   그 막대의 ResizeObserver가 헤더가 얇아질 때 · 아래 막대가 생길 때 · 화면 높이가 바뀔 때를 함께 알린다
// 자바스크립트 전 · 꺼짐에는 붙은 채 나온다 — 낮은 화면(높이 480 아래)은 CSS가 풀어 둔다(WCAG C34 · templates.css)
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react"

import { observeSize } from "../core/observe-size.ts"

/** 칸 따라옴 표지 — 켜지 않음 undefined · 따라옴 on · 길어서 풀림 tall(data-follow) */
function useFollow(ref: RefObject<HTMLDivElement | null>, sticky: boolean) {
  const [tall, setTall] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!sticky || !el) return
    const probe = document.createElement("div")
    probe.setAttribute("aria-hidden", "true")
    probe.style.cssText =
      "position:absolute;top:0;left:0;width:0;visibility:hidden;pointer-events:none"
    document.body.append(probe)
    const measure = () => {
      // 위 틈은 칸 자리의 밀도 값(촘촘 24 · 보통 32 · 넉넉 40) — 변수 글을 그대로 식에
      const gap =
        getComputedStyle(el).getPropertyValue("--kui-sec").trim() || "0px"
      probe.style.height = `max(0px, calc(var(--kui-screen-h) - var(--kui-header-h) - ${gap}))`
      setTall(el.offsetHeight > probe.offsetHeight + 0.5)
    }
    measure()
    const stop = observeSize([el, probe], measure)
    return () => {
      stop()
      probe.remove()
    }
  }, [ref, sticky])
  return sticky ? (tall ? "tall" : "on") : undefined
}

export type PageAsideProps = {
  /** 두 열에서 따라옴(asideSticky) */
  sticky?: boolean
  /** 상세 사이드 영역 너비(data-width — half면 최대 448) */
  width?: 256 | 320 | "half"
  /** 사이드 영역 맨 위 머리(DetailPage headerAt "aside" — 결정 162 G16) — 사이드 영역 자리 안이라 함께 따라오고 길이 재기에도 듦 */
  head?: ReactNode
  children: ReactNode
}

export function PageAside({
  sticky = false,
  width,
  head,
  children,
}: PageAsideProps) {
  const ref = useRef<HTMLDivElement>(null)
  const follow = useFollow(ref, sticky)
  return (
    <div
      ref={ref}
      className="kui-page-aside"
      data-slot="page-aside"
      data-width={width}
      data-follow={follow}
    >
      {head}
      {children}
    </div>
  )
}

/** 본문 칸 자리(.kui-page-main) — 상세 두 열의 본문 칸(사진 칸)이 따라옴(mainSticky — 결정 162 G17) */
export function PageMain({
  sticky = false,
  children,
}: {
  /** 두 열에서 따라옴(mainSticky) */
  sticky?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const follow = useFollow(ref, sticky)
  return (
    <div
      ref={ref}
      className="kui-page-main"
      data-slot="page-main"
      data-follow={follow}
    >
      {children}
    </div>
  )
}
