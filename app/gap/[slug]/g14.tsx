"use client"

// G14 아래 고정 막대 후보(docs/빈틈-G-조사.md G14 3절) — 막대가 「쓸 수 있는 화면 높이」를 줄이는 자리
// 질의: scene=focus|admin · way=now|sub|slot(지금 · 가 시스템이 스스로 뺌 · 나 틀 안 아래 칸) · bars=1|2(검토 막대를 더함) · stack=sum|max
//   가는 gap.css html.demo-gap-sub가 흉내 낸다 — 막대의 쉬는 높이(높이 + 띄움)를 이 쪽이 재서 --demo-gap-bottom에 적는다
import { useEffect } from "react"
import {
  AdminFrame,
  Button,
  FocusPage,
  OverviewPage,
  Panel,
  PlainFrame,
  Scope,
  StickyBar,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"
import { Home, Package } from "lucide-react"

import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g14${q}`
const NAV: SideNavGroup[] = [
  {
    items: [
      { href: HERE("?scene=admin"), label: "대시보드", icon: <Home /> },
      { href: HERE("?scene=admin&at=items"), label: "상품", icon: <Package /> },
    ],
  },
]

/** 가 흉내 — 아래 막대들의 쉬는 높이를 재서 화면 높이에서 뺀다(둘이면 합 또는 큰 것) */
function useSubtract(on: boolean, stack: "sum" | "max") {
  useEffect(() => {
    const root = document.documentElement
    if (!on) return
    const write = () => {
      const bars = [
        ...document.querySelectorAll<HTMLElement>(
          // kui-allow overrides: 판정 쪽 후보 흉내 — 막대의 쉬는 높이를 재서 가(시스템이 스스로 뺌)를 흉내 낸다 · 판정 뒤 걷는다
          '[data-slot="sticky-bar"][data-position="fixed"], [data-slot="demo-review"]'
        ),
      ].map(
        (el) => el.offsetHeight + (parseFloat(getComputedStyle(el).bottom) || 0)
      )
      const h =
        stack === "sum" ? bars.reduce((a, b) => a + b, 0) : Math.max(0, ...bars)
      root.style.setProperty("--demo-gap-bottom", `${Math.ceil(h)}px`)
    }
    root.classList.add("demo-gap-sub")
    write()
    window.addEventListener("resize", write)
    return () => {
      window.removeEventListener("resize", write)
      root.classList.remove("demo-gap-sub")
      root.style.removeProperty("--demo-gap-bottom")
    }
  }, [on, stack])
  useEffect(() => {
    const root = document.documentElement
    if (stack !== "sum") return
    root.classList.add("demo-gap-stack")
    return () => root.classList.remove("demo-gap-stack")
  }, [stack])
}

function Review() {
  return (
    <div data-slot="demo-review" className="demo-gap-review">
      검토 막대(앱) · 상태 선택
    </div>
  )
}

export function G14({ q }: { q: GapQuery }) {
  const scene = q.scene === "admin" ? "admin" : "focus"
  const way = q.way === "sub" || q.way === "slot" ? q.way : "now"
  const two = q.bars === "2"
  const stack = q.stack === "sum" ? "sum" : "max"
  useSubtract(way === "sub", two ? stack : "max")
  const bar = (position: "fixed" | "sticky") =>
    two ? (
      <StickyBar position={position} changed={2}>
        <Button variant="outline">실행 취소</Button>
        <Button>저장</Button>
      </StickyBar>
    ) : (
      <StickyBar
        position={position}
        summaryLabel="고른 상품"
        summaryValue="3개"
      >
        <Button>견적 요청</Button>
      </StickyBar>
    )
  if (scene === "focus")
    return (
      <PlainFrame data-testid="frame">
        <FocusPage>
          <h1 style={{ margin: 0 }}>가입 — 2단계</h1>
          <Panel as="div">
            <p>
              짧은 페이지 — 내용이 화면보다 짧습니다. 문서가 화면보다 길어지면
              헛 스크롤입니다.
            </p>
          </Panel>
        </FocusPage>
        {bar("fixed")}
        {two && <Review />}
      </PlainFrame>
    )
  return (
    <NextNavLocation>
      <Scope theme="admin" radius="base">
        <AdminFrame
          data-testid="frame"
          brand={{ name: "견본 관리" }}
          nav={NAV}
          user={{ name: "김담당", description: "관리자" }}
          crumbs={[{ label: "홈", href: HERE() }, { label: "상품" }]}
        >
          <OverviewPage
            width="full"
            header={{
              title: "상품",
              description:
                "아래 막대가 옆 막대 아래 자리를 가리는지 보는 페이지입니다",
            }}
          >
            <Panel title="첫 판" headingLevel={2}>
              <p>짧은 페이지입니다.</p>
            </Panel>
          </OverviewPage>
          {way === "slot" ? (
            <div className="demo-gap-slot">{bar("sticky")}</div>
          ) : (
            bar("fixed")
          )}
        </AdminFrame>
        {two && <Review />}
      </Scope>
    </NextNavLocation>
  )
}
