"use client"

// G22 OverviewPage hero 제목 위 분류 글(eyebrow) 후보(docs/빈틈-G15-G27-조사.md G22 「판정 항목과 그리는 법」) — 진짜 OverviewPage hero 띠 그대로
// 흉내: PageHero에 eyebrow 자리가 없어 그려진 띠의 .kui-hero-copy 맨 앞(또는 h1 안 맨 앞)에 자리 span을 넣고 React 포털로 표지를 그린다(구현 아님 —
//   판정 뒤 page-hero.tsx가 span.kui-hero-eyebrow를 그리며 걷는다). 값은 이음 CSS(../g22.css)
// 질의(모르는 값은 첫 값 = 권고):
//   k=string|none|node — 판정 1(가 닫힌 글 · 나 자리 없음 — 분류를 설명 앞에 · 다 열린 노드 — Tag를 넣은 꼴)
//   eb=x|b|s — 판정 2 모양((1) --kui-x 흐린 색 · (2) --kui-b 굵기 strong 흐린 색 · (3) --kui-s 흐린 색)
//   gap=1|3 · in=0|1 — 판정 3 자리 · 사이((1) h1 밖 위 사이 --kui-space-1 · (2) 사이 --kui-space-3 · (3) h1 안 span)
//   media=1|0 — 끝 쪽 그림 있음(기본) · 없음
import { OverviewPage, Panel, PlainFrame, Tag } from "kriedombu-ui"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import "../g22.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g22${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const K = ["string", "none", "node"] as const
const EB = ["x", "b", "s"] as const
const GAP = ["1", "3"] as const

const EYEBROW = "겨울 기획전"
const TITLE = "필요한 상품을 찾아 바로 견적을 요청하세요"
const TEXT =
  "상세 화면에서 수량과 배송지를 선택하면 지금 받을 수 있는지 먼저 알려 드립니다."

/** 그려진 띠 안에 자리 span을 넣는다 — 띠는 부품이 그리고, 표지만 포털로(흉내) */
function useSlot(inTitle: boolean, on: boolean) {
  const root = useRef<HTMLDivElement>(null)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!on) return
    const box = root.current
    // kui-allow overrides: 판정 쪽 후보 흉내(G22 가 · 판정 3 (3)) — 히어로 글 칸(또는 제목) 맨 앞에 눈썹 자리를 끼워 넣는다 · 판정 뒤 걷는다
    const sel = inTitle ? ".kui-hero-title" : ".kui-hero-copy"
    const host = box?.querySelector<HTMLElement>(sel)
    if (!host) return
    const el = document.createElement("span")
    el.className = "demo-gap-g22-slot"
    host.prepend(el)
    setSlot(el)
    return () => {
      el.remove()
      setSlot(null)
    }
  }, [inTitle, on])
  return { root, slot }
}

export function G22({ q }: { q: GapQuery }) {
  const k = pick(q.k, K)
  const eb = pick(q.eb, EB)
  const gap = pick(q.gap, GAP)
  const inTitle = q.in === "1"
  const media = q.media !== "0"
  const { root, slot } = useSlot(inTitle, k !== "none")
  const desc =
    k === "none"
      ? "나 자리 없음 — 분류를 설명 글 앞에"
      : k === "node"
        ? "다 열린 노드(Tag)"
        : [
            `가 글 — 크기 --kui-${eb}${eb === "b" ? " · 굵게" : ""} · 흐린 색`,
            inTitle ? "h1 안" : `h1 밖 위 · 사이 --kui-space-${gap}`,
          ].join(" · ")
  return (
    <PlainFrame>
      <div
        ref={root}
        className="demo-gap-g22"
        data-eb={eb}
        data-gap={gap}
        data-in={inTitle ? "" : undefined}
      >
        <OverviewPage
          hero={{
            title: TITLE,
            text: k === "none" ? `${EYEBROW} — ${TEXT}` : TEXT,
            primaryAction: { label: "상품 보기", href: HERE("?at=items") },
            secondaryAction: { label: "견적 요청", href: HERE("?at=quote") },
            media: media ? { src: null, alt: "" } : undefined,
          }}
        >
          <Panel title="이 페이지에서 보는 것" headingLevel={2}>
            <p>{desc}</p>
          </Panel>
        </OverviewPage>
        {slot &&
          createPortal(
            k === "node" ? (
              <span className="demo-gap-g22-node">
                <Tag>{EYEBROW}</Tag>
              </span>
            ) : (
              <span className="demo-gap-g22-eyebrow">{EYEBROW}</span>
            ),
            slot
          )}
      </div>
    </PlainFrame>
  )
}
