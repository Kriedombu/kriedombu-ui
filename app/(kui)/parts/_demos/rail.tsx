"use client"

import { useCallback, useLayoutEffect, useRef, useState } from "react"
import {
  Button,
  Photo,
  Price,
  Rail,
  StatusBadge,
  useReducedMotion,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { SHOTS } from "./_photos"
import { SrGap } from "./_sr-gap"

const NAMES = [
  "이중골 택배 박스 A-12",
  "에어캡 봉투",
  "OPP 테이프",
  "완충재",
  "스트레치 필름",
  "라벨지",
]

function Card({ i, hidden }: { i: number; hidden?: string }) {
  return (
    <a
      href={`#card-${i}`}
      style={{
        display: "grid",
        gap: 8,
        color: "inherit",
        textDecoration: "none",
      }}
    >
      <Photo src={SHOTS[i % 5]} alt="" />
      <span>{NAMES[i % NAMES.length]}</span>
      {hidden && <span className="sr-only">{`\u00a0${hidden}`}</span>}
    </a>
  )
}
const cards = (n: number) =>
  Array.from({ length: n }, (_, i) => <Card key={i} i={i} />)
/** 스크린샷 비교 짝(데모 91 — 상품 카드 넷 × 2)과 같은 칸: 자리 표시자 사진 · 재고 꼬리 · 이름 · 규격 · 금액 */
const SAMPLE_PRODUCTS = [
  ["이중골 택배 박스 A-12", "25개 묶음", 14500, "재고 있음", "success"],
  ["친환경 완충재 벌집지 롤", "너비 500mm · 100m", 23900, "", ""],
  ["불투명 폴리 봉투(대)", "100장", 9800, "품절 임박", "warning"],
  ["냉장 배송용 은박 보냉 박스 중형 대용량 묶음", "10개 묶음", 31000, "", ""],
] as const
function SampleCard({ i }: { i: number }) {
  const [name, spec, price, stock, tone] =
    SAMPLE_PRODUCTS[i % SAMPLE_PRODUCTS.length]
  return (
    <a
      href={`#sample-${i}`}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 0,
        color: "inherit",
        textDecoration: "none",
      }}
    >
      <Photo alt="" />
      <div
        style={{
          minHeight: "calc(var(--kui-ch-lh) + 2 * var(--kui-ch-py))",
        }}
      >
        {tone && (
          <StatusBadge tone={tone} icon={null}>
            {stock}
          </StatusBadge>
        )}
      </div>
      <div>
        <SrGap />
        {name}
      </div>
      <div
        style={{
          fontSize: "var(--kui-x)",
          lineHeight: "var(--kui-x-lh)",
          color: "var(--muted)",
        }}
      >
        <SrGap />
        {spec}
        <SrGap />
      </div>
      <Price value={`${price.toLocaleString("ko-KR")}원`} />
    </a>
  )
}
/** 한 칸 = 줄 너비 전체(배너) — 안내 넷 */
const NOTICES = [
  ["첫째 안내 — 짧은 제목", "안내 설명 자리. 한두 문장이 들어갑니다."],
  [
    "둘째 안내 — 제목이 조금 긴 경우",
    "이전 · 다음 · 점 · 손가락으로 넘깁니다.",
  ],
  ["셋째 안내", "동작 줄이기를 켜면 미끄러지지 않고 바로 옮깁니다."],
  ["넷째 안내", "마지막 칸에서는 「다음」이 막힙니다(포커스는 남습니다)."],
] as const
function Slide({ i }: { i: number }) {
  const [title, text] = NOTICES[i % NOTICES.length]
  return (
    <div
      style={{
        display: "grid",
        alignContent: "end",
        gap: "var(--kui-space-2)",
        minHeight: 160,
        padding: "var(--kui-sec)",
        boxSizing: "border-box",
        borderRadius: "var(--kui-card-r)",
        background: "var(--surface-secondary)",
      }}
    >
      <span style={{ fontSize: "var(--kui-s)", lineHeight: "var(--kui-s-lh)" }}>
        {title}
      </span>
      <SrGap />
      <span>{text}</span>
      <a href={`#notice-${i}`} style={{ minHeight: 24, width: "fit-content" }}>
        자세히<span className="sr-only">{`\u00a0— ${title}`}</span>
      </a>
    </div>
  )
}
const slides = (n: number) =>
  Array.from({ length: n }, (_, i) => <Slide key={i} i={i} />)
/** 가벼운 칸 — 많음 테스트 */
const boxes = (n: number) =>
  Array.from({ length: n }, (_, i) => (
    <a
      key={i}
      href={`#box-${i}`}
      style={{ display: "block", padding: 8, color: "inherit" }}
    >
      칸 {i + 1}
    </a>
  ))

/** 토큰 하나(--kui-motion-* · --kui-ease-*)를 그 요소에서 읽는다 — 시간은 ms 수로 */
const token = (el: Element, name: string) =>
  getComputedStyle(el).getPropertyValue(name).trim()
const ms = (v: string) => parseFloat(v) * (v.endsWith("ms") ? 1 : 1000)

/**
 * 데모의 접고 펼치기(컴포넌트 아님) — 접힌 동안은 display: none(너비 0 — 레일이 너비 0에서 시작하는 테스트 자리). 펼칠 때 · 접을 때 높이 · 투명도가
 * 51 펼침과 같은 모션(150ms · 높이 --ease-out-quad · 투명도 --ease-out — 토큰 --kui-motion-moderate-01 · W2 D2 91). 동작 줄이기면 바로
 */
function FoldBox({
  phase,
  onClosed,
  children,
}: {
  phase: "closed" | "open" | "closing"
  onClosed: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useRef(phase)
  useLayoutEffect(() => {
    const el = ref.current
    const was = seen.current
    seen.current = phase
    if (!el || was === phase) return
    // 하던 모션은 지운다(끝 처리 없이) — 접는 중에 다시 펼치면 펼침만 남게
    for (const x of el.getAnimations()) x.cancel()
    el.style.overflow = ""
    if (
      phase === "closed" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    const h = `${el.scrollHeight}px`
    const timing = {
      duration: ms(token(el, "--kui-motion-moderate-01")),
      easing: token(el, "--kui-ease-out-quad"),
    }
    const fade = {
      duration: timing.duration,
      easing: token(el, "--kui-ease-out"),
    }
    const opening = phase === "open"
    el.style.overflow = "clip"
    const a = el.animate({ height: opening ? ["0px", h] : [h, "0px"] }, timing)
    el.animate({ opacity: opening ? [0, 1] : [1, 0] }, fade)
    a.onfinish = () => {
      el.style.overflow = ""
      if (!opening) onClosed()
    }
  }, [phase, onClosed])
  return (
    <div
      ref={ref}
      data-testid="fold"
      style={{ display: phase === "closed" ? "none" : "block" }}
    >
      {children}
    </div>
  )
}

export default function RailDemo() {
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed")
  const reduced = useReducedMotion()
  const open = phase === "open"
  const closed = useCallback(() => setPhase("closed"), [])
  return (
    <>
      <Section id="twelve" title="열두 장 — 헤더 버튼 · 점">
        <Rail
          data-testid="r12"
          title="추천 상품"
          description="최근 30일 많이 담은 상품"
          action={
            <a
              href="#all"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 24,
              }}
            >
              모두 보기
            </a>
          }
        >
          {cards(12)}
        </Rail>
      </Section>
      <Section id="sample" title="시안 91과 같은 칸(상품 카드 넷 × 2)">
        <Rail data-testid="rs" title="추천 상품(데모와 같은 칸)">
          {Array.from({ length: 8 }, (_, i) => (
            <SampleCard key={i} i={i} />
          ))}
        </Rail>
      </Section>
      <Section id="footer" title="버튼 아래(footer)">
        <Rail data-testid="rfoot" title="새 상품" controls="footer">
          {cards(12)}
        </Rail>
      </Section>
      <Section
        id="sizes"
        title="항목 너비 — itemSize sm 160(기본) · md 200 · lg 240"
        note="고정 너비라 끝 항목이 잘려 보여 더 있음을 알립니다. md · lg는 CardGrid md · lg의 640 이상 최소 너비"
      >
        {(["sm", "md", "lg"] as const).map((size) => (
          <Rail
            key={size}
            data-testid={`rsize-${size}`}
            title={`itemSize ${size}`}
            itemSize={size}
          >
            {cards(12)}
          </Rail>
        ))}
      </Section>
      <Section
        id="full"
        title="한 항목 = 리스트 너비 전체(배너) — itemSize full"
        note="항목 사이 gap 0 · 한 번에 한 항목씩 멈춥니다. 점 수 = 항목 수"
      >
        <Rail data-testid="rfull" title="안내" itemSize="full">
          {slides(4)}
        </Rail>
        <Rail
          data-testid="rfull-foot"
          title="안내(버튼 아래)"
          itemSize="full"
          controls="footer"
        >
          {slides(4)}
        </Rail>
      </Section>
      <Section
        id="sides"
        title="앞뒤 화살표 — controls sides"
        note="리스트 양 끝 위에 겹친 이전 · 다음 버튼(Gallery 화살표와 같은 모양). 끝에 닿은 화살표는 숨기고 키보드 포커스가 닿으면 보입니다"
      >
        <Rail
          data-testid="rsides"
          title="함께 보면 좋은 상품"
          controls="sides"
          itemSize="md"
        >
          {cards(12)}
        </Rail>
        <Rail
          data-testid="rsides-full"
          title="안내(앞뒤 화살표)"
          controls="sides"
          itemSize="full"
        >
          {slides(4)}
        </Rail>
      </Section>
      <Section id="nodots" title="점 없음 · 버튼 없음">
        <Rail data-testid="rnodots" title="점 없음" hasDots={false}>
          {cards(12)}
        </Rail>
        <Rail data-testid="rnoctl" title="버튼 없음" hasControls={false}>
          {cards(12)}
        </Rail>
      </Section>
      <Section id="few" title="한 장 · 0장 · 제목이 글이 아님">
        <Rail data-testid="r1" title="한 장">
          {cards(1)}
        </Rail>
        <div data-testid="r0-box">
          <Rail data-testid="r0" title="0장">
            {[]}
          </Rail>
        </div>
        <Rail data-testid="rnode" title={<span>그림 제목</span>}>
          {cards(12)}
        </Rail>
      </Section>
      <Section
        id="fold"
        title="접힌 안(너비 0)에서 시작 — 접고 펼침 150ms(51 펼침과 같은 모션 · W2 D2 91)"
      >
        <Button
          variant="outline"
          data-testid="fold-open"
          onPress={() =>
            setPhase(open ? (reduced ? "closed" : "closing") : "open")
          }
        >
          {open ? "접기" : "펼치기"}
        </Button>
        <FoldBox phase={phase} onClosed={closed}>
          <Rail data-testid="rfold" title="접힌 줄">
            {cards(12)}
          </Rail>
        </FoldBox>
      </Section>
      <Section id="many" title="많음 — 점이 20을 넘음">
        <Rail data-testid="rmany" title="많은 칸">
          {boxes(160)}
        </Rail>
      </Section>
      <Section id="sr" title="카드 안의 화면 읽기 글 · 긴 제목">
        <Rail data-testid="rsr" title={KO60}>
          {Array.from({ length: 8 }, (_, i) => (
            <Card key={i} i={i} hidden={KO60} />
          ))}
        </Rail>
      </Section>
    </>
  )
}
