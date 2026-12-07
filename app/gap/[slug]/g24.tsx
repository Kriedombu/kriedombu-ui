"use client"

// G24 Split 옆칸 시작 쪽(좁은 그림 + 글) 후보(docs/빈틈-G15-G27-조사.md G24 「판정 항목과 그리는 법」) — 첫째 칸 Photo 2:3 · 둘째 칸 DetailList + Panel
// 흉내: 가(Split aside asideAt="start")와 나(Split layout="media" — Every Layout Sidebar)는 Split에 자리가 없어 이음 CSS(../g24.css)의 격자로 그림
//   (판정 뒤 Grid.tsx · layout.css로 옮기며 걷는다). 다(half 그대로 — 지금)는 진짜 Split layout="half" + 그림 최대 256 가운데(잎 d-l1 mx-auto · 견본 max-w-64 흉내)
// 시작 칸은 늘 첫째 자식(WCAG 1.3.2 · 2.4.3 — CSS order로 바꾸지 않음)
// 질의(모르는 값은 첫 값 = 권고):
//   k=start|media|half — 판정 1(half = 지금)
//   w=256|320|176|240 — 판정 2 시작 칸 폭(k=media는 176|240 · 기본 240). 내용 폭(3)은 자리표시 그림에 제 폭이 없어 따로 그리지 않음
//   stack=800|760|50 — 판정 3 쌓이는 때(부모 800 · 760 · 본문 50% 아래 — k=media는 늘 50)
//   img=start|center|full — 판정 4 쌓였을 때 그림 칸(칸 폭 그대로 시작선 · 가운데 · 꽉 참)
import {
  ButtonLink,
  DetailList,
  OverviewPage,
  Panel,
  Photo,
  PlainFrame,
  Split,
} from "kriedombu-ui"

import "../g24.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g24${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const K = ["start", "media", "half"] as const
const W = ["256", "320", "176", "240"] as const
const MEDIA_W = ["240", "176"] as const
const STACK = ["800", "760", "50"] as const
const IMG = ["start", "center", "full"] as const

const DETAILS = [
  { label: "가격", value: "24,000원" },
  { label: "규격", value: "200 × 230cm · 2장" },
  { label: "재고", value: "바로 보낼 수 있음" },
  { label: "배송", value: "주문 다음 날 출고" },
]

function Art() {
  return (
    <Photo
      src={null}
      alt=""
      ratio="2:3"
      placeholder="tone"
      seed="g24-1"
      cover={{ title: "겨울 담요", sub: "세트" }}
    />
  )
}

function Info() {
  return (
    <>
      <DetailList items={DETAILS} />
      <Panel title="주문" headingLevel={2}>
        <p>수량과 배송지를 고르면 받을 수 있는 날을 먼저 알려 드립니다.</p>
        <ButtonLink href={HERE("?at=quote")}>견적 요청</ButtonLink>
      </Panel>
    </>
  )
}

export function G24({ q }: { q: GapQuery }) {
  const k = pick(q.k, K)
  const w = k === "media" ? pick(q.w, MEDIA_W) : pick(q.w, W)
  const stack = k === "media" ? "50" : pick(q.stack, STACK)
  const img = pick(q.img, IMG)
  const desc =
    k === "half"
      ? "다 Split half 그대로(지금) — 그림 최대 256 가운데"
      : [
          k === "start"
            ? `가 Split aside asideAt="start" — 시작 칸 ${w}`
            : `나 Split layout="media" — 그림 칸 ${w}`,
          stack === "50" ? "본문 50% 아래면 쌓임" : `부모 ${stack} 아래 쌓임`,
          img === "start"
            ? "쌓이면 그림 칸 폭 그대로 시작선"
            : img === "center"
              ? "쌓이면 그림 칸 폭 그대로 가운데"
              : "쌓이면 그림 꽉 참",
        ].join(" · ")
  return (
    <PlainFrame>
      <OverviewPage header={{ title: "G24 겨울 담요 세트", description: desc }}>
        {k === "half" ? (
          <Split layout="half">
            <div className="demo-gap-g24-halfart">
              <Art />
            </div>
            <div className="demo-gap-g24-info">
              <Info />
            </div>
          </Split>
        ) : (
          <div className="demo-gap-g24">
            <div
              className="demo-gap-g24-split"
              data-k={k}
              data-w={w}
              data-stack={stack}
              data-img={img}
            >
              <div className="demo-gap-g24-start">
                <Art />
              </div>
              <div className="demo-gap-g24-info">
                <Info />
              </div>
            </div>
          </div>
        )}
      </OverviewPage>
    </PlainFrame>
  )
}
