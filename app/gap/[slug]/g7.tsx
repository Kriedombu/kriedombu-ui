"use client"

// G7 옆칸 따라옴 · 폭 후보(docs/빈틈-G-조사.md G7 절 「판정 항목과 그리는 법」) — 지금 부품(SiteFrame · DetailPage · Panel)에 이음 CSS(../g7.css)로 후보를 흉내 낸다
// 질의(모르는 값은 첫 값 = 권고):
//   look=rec|now|leaf — now 지금 꼴(320 · 따라오지 않음) · leaf 잎 원래 꼴(웹 b8d1c59^ — 화면 1024부터 최대 416 · 사이 48 · 머리글 + 32 아래에 붙어 따라옴 · 길이 재기 없음)
//   w=320|256|half|400|448|416|step — 옆칸 폭(G7-1). 앞 셋은 asideWidth 그대로 · 나머지는 이음 CSS가 열을 바꿈(step은 320 → 화면 1024부터 400)
//   follow=frame|panel|none — 따라옴 자리(G7-2 가 · 나 · 다). half면 부모 760부터(G7-5)
//   top=sec|0|12 — 따라올 때 위 틈(G7-3)
//   tall=off|scroll — 옆칸이 쓸 수 있는 높이보다 길 때(G7-4 — 따라오지 않음 · 최대 높이 + 제 스크롤)
//   narrow=end|start — 한 열일 때 옆칸 자리(G7-6)
//   content=command|two|tall — 옆칸 내용(신청 칸 · 신청 칸 + 활동 판 · 보기 여덟)
//   long=1 본문을 옆칸보다 길게 · bar=1 아래 고정 막대 · cut=sub|now — 길이 재기에서 막대를 뺌(G14 가와 한 식) · 지금 꼴(innerHeight − 머리글)(G7-7)
import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  ActivityPanel,
  Button,
  DetailPage,
  Panel,
  RadioGroup,
  SegmentedControl,
  SiteFrame,
  StatusBadge,
  StickyBar,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import "../g7.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g7${q}`
const NAV = [
  { href: HERE(), label: "항목" },
  { href: HERE("?at=request"), label: "신청 내역" },
  { href: HERE("?at=help"), label: "도움말" },
]

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

type Opt = {
  w: "320" | "256" | "half" | "400" | "448" | "416" | "step" | "leaf"
  follow: "frame" | "panel" | "none"
  top: "sec" | "0" | "12" | "32"
  tall: "off" | "scroll" | "none"
  narrow: "end" | "start"
  content: "command" | "two" | "tall"
  long: boolean
  bar: boolean
  cut: "sub" | "now"
}

function options(q: GapQuery): Opt {
  const look = pick(q.look, ["rec", "now", "leaf"] as const)
  const base = {
    narrow: pick(q.narrow, ["end", "start"] as const),
    content: pick(q.content, ["command", "two", "tall"] as const),
    long: q.long === "1",
    bar: q.bar === "1",
    cut: pick(q.cut, ["sub", "now"] as const),
  }
  if (look === "now")
    return { ...base, w: "320", follow: "none", top: "sec", tall: "off" }
  if (look === "leaf")
    return { ...base, w: "leaf", follow: "frame", top: "32", tall: "none" }
  return {
    ...base,
    w: pick(q.w, ["320", "256", "half", "400", "448", "416", "step"] as const),
    follow: pick(q.follow, ["frame", "panel", "none"] as const),
    top: pick(q.top, ["sec", "0", "12"] as const),
    tall: pick(q.tall, ["off", "scroll"] as const),
  }
}

/** 화면 이벤트 — 막대 높이를 화면 높이에서 뺀 뒤 따라오는 칸이 다시 잰다 */
const SCREEN_EVENT = "demo-g7-screen"

/** 가(G14 — 시스템이 스스로 뺌) 흉내 — g14.tsx useSubtract를 본뜸. 막대의 쉬는 높이를 재서 화면 높이(--kui-screen-h)에서 뺀다(gap.css html.demo-gap-sub) */
function useSubtract(on: boolean) {
  useEffect(() => {
    const root = document.documentElement
    if (!on) return
    const write = () => {
      const bars = [
        ...document.querySelectorAll<HTMLElement>(
          // kui-allow overrides: 판정 페이지 후보 흉내 — 막대의 쉬는 높이를 재서 G14 가(시스템이 스스로 뺌)를 흉내 낸다 · 판정 뒤 걷는다
          '[data-slot="sticky-bar"][data-position="fixed"]'
        ),
      ].map(
        (el) => el.offsetHeight + (parseFloat(getComputedStyle(el).bottom) || 0)
      )
      root.style.setProperty(
        "--demo-gap-bottom",
        `${Math.ceil(Math.max(0, ...bars))}px`
      )
      window.dispatchEvent(new Event(SCREEN_EVENT))
    }
    root.classList.add("demo-gap-sub")
    write()
    window.addEventListener("resize", write)
    return () => {
      window.removeEventListener("resize", write)
      root.classList.remove("demo-gap-sub")
      root.style.removeProperty("--demo-gap-bottom")
      window.dispatchEvent(new Event(SCREEN_EVENT))
    }
  }, [on])
}

/** CSS 길이 식을 그 자리 문맥에서 px로 푼다(변수는 rem일 수도 있다 — SummaryPanel 재기와 같은 꼴) */
function lengthAt(el: HTMLElement, expr: string) {
  const probe = document.createElement("div")
  probe.style.cssText = `position:absolute;visibility:hidden;height:${expr}`
  el.append(probe)
  const h = probe.offsetHeight
  probe.remove()
  return h
}

/** 따라오는 감싸개 — 가는 옆칸 내용 전체 하나, 나는 판마다 하나. 길이 재기는 05 40-16(판이 화면보다 길면 따라오지 않음)을 틀로 올린 꼴 */
function Follow({
  o,
  label,
  children,
}: {
  o: Opt
  label: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [tall, setTall] = useState(false)
  const [over, setOver] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || o.tall === "none") return
    const measure = () => {
      if (o.tall === "off") {
        const head = lengthAt(el, "var(--kui-header-h)")
        const gap = lengthAt(el, "var(--demo-g7-gap)")
        // 지금 꼴(SummaryPanel)은 innerHeight − 머리글 · 권고는 아래 막대를 뺀 화면 높이(G14 가 뒤의 --kui-screen-h)
        const screen =
          o.cut === "sub"
            ? lengthAt(el, "var(--kui-screen-h)")
            : window.innerHeight
        setTall(el.offsetHeight > screen - head - gap)
      } else setOver(el.scrollHeight > el.clientHeight + 1)
    }
    measure()
    let frame = 0
    // 크기 감시의 일은 다음 그림에서(패키지 observeSize와 같은 꼴 — ResizeObserver loop를 남기지 않음)
    const ro = new ResizeObserver(() => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    })
    ro.observe(el)
    window.addEventListener("resize", measure)
    window.addEventListener(SCREEN_EVENT, measure)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", measure)
      window.removeEventListener(SCREEN_EVENT, measure)
    }
  }, [o.tall, o.cut])
  const at = o.w === "leaf" ? "leaf" : o.w === "half" ? "760" : "800"
  const scroll = o.tall === "scroll" && over
  return (
    <div
      ref={ref}
      className="demo-gap-g7-follow"
      data-at={at}
      data-top={o.top}
      data-tall={o.tall}
      data-on={o.tall === "off" && tall ? undefined : ""}
      tabIndex={scroll ? 0 : undefined}
      role={scroll ? "region" : undefined}
      aria-label={scroll ? label : undefined}
    >
      {children}
    </div>
  )
}

const UNITS = [
  {
    value: "box",
    label: "상자 단위",
    help: "한 상자 12개 · 가장 많이 신청합니다",
  },
  { value: "pack", label: "묶음 단위", help: "한 묶음 4개" },
  { value: "piece", label: "낱개", help: "1개부터 신청합니다" },
  {
    value: "pallet",
    label: "팔레트 단위",
    help: "한 팔레트 40상자 · 화물로 보냅니다",
  },
  { value: "month", label: "정기 신청", help: "매달 같은 날 같은 수량" },
  { value: "sample", label: "견본 신청", help: "한 번만 · 무료" },
  { value: "split", label: "나눠 받기", help: "두 번에 나눠 보냅니다" },
  { value: "pickup", label: "직접 받기", help: "물류 센터에서 받습니다" },
]

/** 웹 상세 신청 칸(앱 CommandPanel — 라디오 카드 넷 · 옵션 둘 · 미리 알림 · 신청 단추) 흉내 */
function Command({ many }: { many: boolean }) {
  return (
    <Panel as="div" title="신청하기" headingLevel={2}>
      <div className="demo-gap-g7-stack">
        <RadioGroup
          label="단위"
          options={UNITS.slice(0, many ? 8 : 4)}
          defaultValue="box"
        />
        <SegmentedControl
          label="기한"
          options={[
            { value: "yes", label: "기한 있음" },
            { value: "no", label: "기한 없음" },
          ]}
          defaultValue="yes"
          fullWidth
        />
        <p className="demo-gap-g7-note">
          신청하면 담당자가 하루 안에 수량과 금액을 알려 드립니다.
        </p>
        <Button fullWidth>신청하기</Button>
      </div>
    </Panel>
  )
}

function Activity() {
  return (
    <ActivityPanel
      title="최근 활동"
      items={[
        { who: "김담당", what: "수량을 변경했습니다", when: "오늘 10:20" },
        { who: "이구매", what: "신청을 접수했습니다", when: "어제 16:05" },
        { who: "박물류", what: "출고를 예약했습니다", when: "12월 3일" },
      ]}
    />
  )
}

function Aside({ o }: { o: Opt }) {
  const command = <Command key="command" many={o.content === "tall"} />
  const parts =
    o.content === "two" ? [command, <Activity key="activity" />] : [command]
  if (o.follow === "none") return <>{parts}</>
  if (o.follow === "panel")
    return (
      <>
        {parts.map((p, i) => (
          <Follow key={i} o={o} label="신청 칸">
            {p}
          </Follow>
        ))}
      </>
    )
  return (
    <Follow o={o} label="신청 칸">
      {parts}
    </Follow>
  )
}

const ROWS = [
  {
    place: "서울 물류 센터",
    count: "120상자",
    tone: "success",
    state: "신청 가능",
  },
  {
    place: "부산 물류 센터",
    count: "40상자",
    tone: "warning",
    state: "얼마 남지 않음",
  },
  { place: "대전 물류 센터", count: "0상자", tone: "danger", state: "품절" },
  {
    place: "광주 물류 센터",
    count: "75상자",
    tone: "success",
    state: "신청 가능",
  },
] as const

function Body({ long }: { long: boolean }) {
  return (
    <>
      <Panel title="위치별 단위" headingLevel={2}>
        <ul className="demo-gap-g7-units">
          {ROWS.map((r) => (
            <li key={r.place}>
              <span>{r.place}</span>
              <span className="demo-gap-g7-count">{r.count}</span>
              <StatusBadge tone={r.tone}>{r.state}</StatusBadge>
            </li>
          ))}
        </ul>
      </Panel>
      {long &&
        Array.from({ length: 10 }, (_, i) => (
          <Panel key={i} title={`설명 ${i + 1}`} headingLevel={2}>
            <p className="demo-gap-g7-para">
              본문이 옆칸보다 길어야 옆칸이 따라오는 것이 보입니다. 이 판은 긴
              상품 설명 · 규격 · 배송 안내 자리입니다.
            </p>
          </Panel>
        ))}
    </>
  )
}

export function G7({ q }: { q: GapQuery }) {
  const o = options(q)
  useSubtract(o.bar && o.cut === "sub")
  // 앞 셋은 열거형 그대로 · 나머지(400 · 448 · 416 · step · 잎 원래)는 320을 주고 이음 CSS가 열을 바꾼다
  const asideWidth = o.w === "half" ? "half" : o.w === "256" ? 256 : 320
  return (
    <NextNavLocation>
      <SiteFrame
        data-testid="frame"
        brand={{ name: "견본 상점", href: HERE() }}
        nav={NAV}
        navTitle="견본 상점"
        footer={{
          lines: [
            "(주)견본상점 · 대표 김견본",
            "사업자 등록 번호 000-00-00000",
          ],
          links: [{ href: HERE("?at=terms"), label: "이용약관" }],
        }}
      >
        <div className="demo-gap-g7-w" data-w={o.w} data-narrow={o.narrow}>
          <DetailPage
            header={{
              title: "견본 항목 01",
              description: "옆칸 폭 · 따라옴 후보를 보는 페이지입니다",
              meta: "분류 1",
              parentLink: { href: HERE("?at=list"), label: "항목 목록" },
            }}
            asideWidth={asideWidth}
            aside={<Aside o={o} />}
          >
            <Body long={o.long} />
          </DetailPage>
        </div>
        {o.bar && (
          <StickyBar
            position="fixed"
            summaryLabel="고른 상품"
            summaryValue="3개"
          >
            <Button>견적 요청</Button>
          </StickyBar>
        )}
      </SiteFrame>
    </NextNavLocation>
  )
}
