"use client"

// G26 OverviewPage hero 설명 글 크기 · 사이 후보(docs/빈틈-G15-G27-조사.md G26 「판정 항목과 그리는 법」) — 진짜 OverviewPage hero 띠 그대로
// 흉내: 설명 크기 · 제목과 사이만 이음 CSS(../g26.css)로 덮는다(판정 뒤 templates.css .kui-hero-copy · .kui-hero-sub로 옮기며 걷는다)
// head=1이면 본문에 표시 머리(PageHead size="display" — ListPage header size="display"가 그리는 머리 줄과 같은 부품) 견본 하나
// 질의(모르는 값은 첫 값 = 권고):
//   sub=s|x|b — 판정 1 설명 크기(x = 지금) · gap=5|1|3 — 판정 2 제목 ↔ 설명 사이(1 = 지금)
//   head=0|1 · both=0|1 — 판정 3(both=1이면 표시 머리 설명도 같은 값으로 — 「함께」)
//   d=compact|regular|roomy — 밀도(없으면 앱 기본 — 견본 앱 compact)
import {
  OverviewPage,
  PageHead,
  Panel,
  PlainFrame,
  Scope,
  type Density,
} from "kriedombu-ui"
import type { ReactNode } from "react"

import "../g26.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g26${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const SUB = ["s", "x", "b"] as const
const GAP = ["5", "1", "3"] as const
const DENSITY = ["", "compact", "regular", "roomy"] as const

const SPACE = { "1": "4", "3": "12", "5": "24" } as const

export function G26({ q }: { q: GapQuery }) {
  const sub = pick(q.sub, SUB)
  const gap = pick(q.gap, GAP)
  const head = q.head === "1"
  const both = q.both === "1"
  const d = pick(q.d, DENSITY)
  const desc = [
    `설명 --kui-${sub}${sub === "x" && gap === "1" ? "(지금)" : ""}`,
    `제목 ↔ 설명 --kui-space-${gap}(${SPACE[gap]})`,
    head ? (both ? "표시 머리 설명도 함께" : "표시 머리 설명은 그대로") : null,
    d ? `밀도 ${d}` : null,
  ]
    .filter(Boolean)
    .join(" · ")
  const page: ReactNode = (
    <div
      className="demo-gap-g26"
      data-sub={sub}
      data-gap={gap}
      data-both={both ? "" : undefined}
    >
      <OverviewPage
        hero={{
          title: "필요한 상품을 찾아 바로 견적을 요청하세요",
          text: "상세 화면에서 수량과 배송지를 선택하면 지금 받을 수 있는지 먼저 알려 드립니다.",
          primaryAction: { label: "상품 보기", href: HERE("?at=items") },
          secondaryAction: { label: "견적 요청", href: HERE("?at=quote") },
          media: { src: null, alt: "" },
        }}
      >
        {head && (
          <PageHead
            level={2}
            size="display"
            title="이번 주 많이 찾는 상품"
            description="지난 7일 견적 요청이 많았던 상품입니다."
          />
        )}
        <Panel title="이 페이지에서 보는 것" headingLevel={2}>
          <p>{desc}</p>
        </Panel>
      </OverviewPage>
    </div>
  )
  return (
    <PlainFrame>
      {d ? <Scope density={d as Density}>{page}</Scope> : page}
    </PlainFrame>
  )
}
