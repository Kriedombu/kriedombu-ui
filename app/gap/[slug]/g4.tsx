"use client"

// G4 전체 폭 띠 · 히어로 후보(docs/빈틈-G-조사.md G4 절 「판정 항목과 그리는 법」) — 지금 부품 + 이음 CSS(../g4.css)로 후보 모양을 흉내 낸다(구현 아님)
// 셸은 진짜 SiteFrame — main이 이미 화면 폭이라 띠를 틀 앞 형제로 두면 탈출 없이 화면 끝까지 닿는 것을 그대로 보인다
// 질의(모르는 값은 첫 값 = 권고):
//   scene=home|detail(첫 화면 히어로 · 상세 띠 머리)
//   way=slot|band|bleed|now — 판정 1. slot 가(틀의 닫힌 자리) · band 나(배치 부품 Band)는 그림이 같다(띠를 틀 앞 형제로).
//     bleed 다(Container 번짐 — 틀 본문 첫 자식을 화면 끝까지 · 위 --sec 틈) · now 지금 패키지로 그린 꼴(번짐 없음 — Split half · 틀 머리)
//   ratio=60|50|40(판정 2 — 글 몫 %) · narrow=below|hide|above(판정 3) · from=760|1024(판정 4) · tone=accent|subtle|none(판정 5)
//   pad=9|7|screen(판정 6) · headpad=sec|7(판정 7 — scene=detail) · max=none|1584(판정 8)
//   type=t|g5(히어로 제목 — 지금 t · G5 권고 표시 단계) · media=stripes|tone(그림 자리표시) · guide=1(쪽 열 왼쪽 선) · state=ready|loading(scene=detail)
import "../g4.css"
import {
  BackButton,
  ButtonGroup,
  ButtonLink,
  Columns,
  Container,
  DetailPage,
  OverviewPage,
  PageHead,
  Panel,
  Photo,
  SiteFrame,
  Skeleton,
  Split,
  Stack,
  StatusBadge,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g4${q}`
const NAV = [
  { href: HERE(), label: "첫 화면" },
  { href: HERE("?scene=detail"), label: "상품 상세" },
  { href: HERE("?at=help"), label: "도움말" },
]
const HERO = {
  title: "필요한 상품을 찾아 바로 견적을 요청하세요",
  text: "상세 화면에서 수량과 배송지를 선택하면 지금 받을 수 있는지 먼저 알려 드립니다.",
}
const ITEM = {
  title: "겨울 담요 세트",
  description: "극세사 담요 두 장과 베개 덮개 한 쌍을 함께 담았습니다",
  meta: "상품 번호 A-1024 · 2026-12-07 등록",
}
const PANELS = [
  { title: "새로 들어온 상품", text: "이번 주에 들어온 상품 12개입니다." },
  { title: "많이 찾는 상품", text: "지난달 견적 요청이 많았던 상품입니다." },
  { title: "견적 안내", text: "견적은 영업일 하루 안에 보내 드립니다." },
]

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

type Opt = {
  scene: "home" | "detail"
  way: "slot" | "band" | "bleed" | "now"
  ratio: "60" | "50" | "40"
  narrow: "below" | "hide" | "above"
  from: "760" | "1024"
  tone: "accent" | "subtle" | "none"
  pad: "9" | "7" | "screen"
  headpad: "sec" | "7"
  max: "none" | "1584"
  type: "t" | "g5"
  media: "stripes" | "tone"
  guide: boolean
  loading: boolean
}

function Art({ o, ratio }: { o: Opt; ratio: "fill" | "4:3" }) {
  return o.media === "tone" ? (
    <Photo
      src={null}
      alt=""
      ratio={ratio}
      radius={ratio === "fill" ? "none" : "photo"}
      placeholder="tone"
      seed="견본"
    />
  ) : (
    <Photo
      src={null}
      alt=""
      ratio={ratio}
      radius={ratio === "fill" ? "none" : "photo"}
      placeholder="stripes"
    />
  )
}

/** 히어로 글 — 후보 가의 자료(제목 · 글 · 행동 둘: primary · outline)를 지금 부품으로. 제목 크기는 G5 판정을 따른다(지금 t) */
function HeroText() {
  return (
    <Stack gap="card">
      <PageHead title={HERO.title} level={1} description={HERO.text} />
      <ButtonGroup align="start">
        <ButtonLink href={HERE("?at=items")}>상품 보기</ButtonLink>
        <ButtonLink href={HERE("?at=quote")} variant="outline">
          견적 요청
        </ButtonLink>
      </ButtonGroup>
    </Stack>
  )
}

/** 전체 폭 띠 히어로 — 글은 쪽 열에, 그림은 끝 쪽 화면 끝까지(반쪽 번짐) */
function Hero({ o }: { o: Opt }) {
  return (
    <section
      className="demo-gap-g4-hero"
      aria-label="첫 화면"
      data-tone={o.tone}
      data-ratio={o.ratio}
      data-narrow={o.narrow}
      data-from={o.from}
      data-pad={o.pad}
      data-max={o.max}
      data-type={o.type}
    >
      <div className="demo-gap-g4-hero-in">
        <div className="demo-gap-g4-text">
          <HeroText />
        </div>
        <div className="demo-gap-g4-media">
          <Art o={o} ratio="fill" />
        </div>
      </div>
    </section>
  )
}

function Body() {
  return (
    <Columns count={3}>
      {PANELS.map((p) => (
        <Panel key={p.title} title={p.title} headingLevel={2}>
          <p>{p.text}</p>
        </Panel>
      ))}
    </Columns>
  )
}

function Home({ o }: { o: Opt }) {
  if (o.way === "now")
    return (
      <OverviewPage>
        <div className="demo-gap-g4-now" data-type={o.type}>
          <Split layout="half">
            <HeroText />
            <Art o={o} ratio="4:3" />
          </Split>
        </div>
        <Body />
      </OverviewPage>
    )
  if (o.way === "bleed")
    return (
      <OverviewPage>
        <div className="demo-gap-g4-bleed">
          <Hero o={o} />
        </div>
        <Body />
      </OverviewPage>
    )
  return (
    <>
      <Hero o={o} />
      <OverviewPage>
        <Body />
      </OverviewPage>
    </>
  )
}

/** 상세 — 띠 머리(후보 가의 header.band)를 지금 부품으로: 띠 > Container > PageHead, 아래 DetailPage(머리 없음) */
function Detail({ o }: { o: Opt }) {
  const parentLink = { href: HERE(), label: "상품 목록" }
  const loading = o.loading
    ? { label: "상품 정보를 불러오는 중입니다" }
    : undefined
  const body = o.loading ? (
    <Skeleton lines={4} />
  ) : (
    <>
      <Panel title="상품 설명" headingLevel={2}>
        <p>두 장 모두 세탁기로 빨 수 있습니다.</p>
      </Panel>
      <Panel title="배송 안내" headingLevel={2}>
        <p>주문 다음 날 보냅니다.</p>
      </Panel>
    </>
  )
  const aside = o.loading ? (
    <Skeleton shape="box" />
  ) : (
    <Panel title="견적 요약" headingLevel={2}>
      <p>수량을 선택하면 견적 금액이 나옵니다.</p>
    </Panel>
  )
  if (o.way === "now")
    return (
      <DetailPage
        header={{
          ...ITEM,
          parentLink,
          badge: { tone: "success", label: "판매 중" },
        }}
        loading={loading}
        aside={aside}
      >
        {body}
      </DetailPage>
    )
  const band = (
    <div className="demo-gap-g4-band" data-tone={o.tone} data-pad={o.headpad}>
      <Container>
        {o.loading ? (
          <BackButton
            variant="link"
            href={parentLink.href}
            label={parentLink.label}
          />
        ) : (
          <PageHead
            title={ITEM.title}
            level={1}
            parentLink={parentLink}
            description={ITEM.description}
            meta={ITEM.meta}
            badge={<StatusBadge tone="success">판매 중</StatusBadge>}
          />
        )}
      </Container>
    </div>
  )
  const header = o.loading ? { title: "상품 상세", isHidden: true } : undefined
  if (o.way === "bleed")
    return (
      <DetailPage
        header={header}
        loading={loading}
        aside={aside}
        notice={<div className="demo-gap-g4-bleed">{band}</div>}
      >
        {body}
      </DetailPage>
    )
  return (
    <>
      {band}
      <DetailPage header={header} loading={loading} aside={aside}>
        {body}
      </DetailPage>
    </>
  )
}

export function G4({ q }: { q: GapQuery }) {
  const o: Opt = {
    scene: pick(q.scene, ["home", "detail"] as const),
    way: pick(q.way, ["slot", "band", "bleed", "now"] as const),
    ratio: pick(q.ratio, ["60", "50", "40"] as const),
    narrow: pick(q.narrow, ["below", "hide", "above"] as const),
    from: pick(q.from, ["760", "1024"] as const),
    tone: pick(q.tone, ["accent", "subtle", "none"] as const),
    pad: pick(q.pad, ["9", "7", "screen"] as const),
    headpad: pick(q.headpad, ["sec", "7"] as const),
    max: pick(q.max, ["none", "1584"] as const),
    type: pick(q.type, ["t", "g5"] as const),
    media: pick(q.media, ["stripes", "tone"] as const),
    guide: q.guide === "1",
    loading: q.state === "loading",
  }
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
        }}
      >
        <div className="demo-gap-g4-stage" data-way={o.way}>
          {o.scene === "detail" ? <Detail o={o} /> : <Home o={o} />}
          {o.guide && <span className="demo-gap-g4-guide" aria-hidden="true" />}
        </div>
      </SiteFrame>
    </NextNavLocation>
  )
}
