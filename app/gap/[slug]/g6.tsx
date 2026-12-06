"use client"

// G6 Banner 자리 후보(docs/빈틈-G-조사.md G6 절 「판정 항목과 그리는 법」) — 행동 · 표지 글 · 그림 자리와 D-L3 옆칸 판.
// 후보 가(block에 닫힌 자료)는 부품이 그릴 모양을 지금 부품 + 이음 CSS(g6.css)로 흉내 낸 것이다(판정 뒤 Banner · card.css로 옮기며 걷는다)
// 질의(모르는 값은 권고 — 첫 값):
//   part=all|banner|aside|name · look=rec|now|dl1|dl3(한 번에 — 권고 · 지금 패키지 · 잎 D-L1 배너 · 잎 D-L3 ProfilePanel 흉내)
//   배너 act=2|1|0|link|stretch · eyebrow=text|tag|none · tone=soft|action|dark · media=end|none|overhang|bleed ·
//        narrow=auto|stack|hide · alt=0|1 · rail=1|0 · art=each|shared · title=s|t|d · minh=0|1
//   옆칸 head=person|round · overlap=0|1 · nest=aside|one|inner
import Link from "next/link"
import type { ReactNode } from "react"
import {
  AsidePanel,
  Avatar,
  Banner,
  ButtonGroup,
  ButtonLink,
  Divider,
  LinkCard,
  OverviewPage,
  Panel,
  Person,
  Photo,
  PlainFrame,
  ProgressBar,
  Rail,
  Scope,
  Stack,
  Tag,
} from "kriedombu-ui"

import "../g6.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g6${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const PART = ["all", "banner", "aside", "name"] as const
const LOOK = ["rec", "now", "dl1", "dl3"] as const
const ACT = ["2", "1", "0", "link", "stretch"] as const
const EYEBROW = ["text", "tag", "none"] as const
const TONE = ["soft", "action", "dark"] as const
const MEDIA = ["end", "none", "overhang", "bleed"] as const
const NARROW = ["auto", "stack", "hide"] as const
const TITLE = ["s", "t", "d"] as const
const HEAD = ["person", "round"] as const
const NEST = ["aside", "one", "inner"] as const

/** 한 질의로 서는 꼴 — 낱 질의가 있으면 그것이 이긴다 */
const LOOKS: Record<(typeof LOOK)[number], GapQuery> = {
  rec: {},
  // 지금 패키지 — block(판 전체 링크 · 바탕 action) 하나
  now: {
    act: "link",
    eyebrow: "none",
    tone: "action",
    media: "none",
    rail: "0",
  },
  // 잎 D-L1 배너(웹 components/presets/d-l1/home.tsx 61-139) — 알약 표지 · 짙은 판 · 슬라이드 밖 걸친 그림 하나 · 좁으면 그림 숨김 · 제목 --kui-t · 22rem
  dl1: {
    act: "2",
    eyebrow: "tag",
    tone: "dark",
    narrow: "hide",
    rail: "1",
    art: "shared",
    title: "t",
    minh: "1",
  },
  // 잎 D-L3 ProfilePanel(웹 components/presets/d-l3/profile.tsx 65-216) — 동그란 얼굴 · 위로 걸친 표지 · 옅은 판 안 흰 칸
  dl3: { head: "round", overlap: "1", nest: "inner" },
}

type Opt = {
  part: (typeof PART)[number]
  act: (typeof ACT)[number]
  eyebrow: (typeof EYEBROW)[number]
  tone: (typeof TONE)[number]
  media: (typeof MEDIA)[number]
  narrow: "stack" | "hide"
  alt: boolean
  rail: boolean
  shared: boolean
  title: (typeof TITLE)[number]
  minh: boolean
  head: (typeof HEAD)[number]
  overlap: boolean
  nest: (typeof NEST)[number]
}

type Slide = {
  eyebrow: string
  title: string
  text: string
  cover: { title: string; sub?: string }
  actions: [string, string]
}

const SLIDES: Slide[] = [
  {
    eyebrow: "겨울 기획전",
    title: "겨울 신상품 최대 30% 할인",
    text: "12월 31일까지 기획전 상품을 할인된 가격에 주문할 수 있습니다.",
    cover: { title: "겨울 기획", sub: "12월" },
    actions: ["기획전 보기", "쿠폰 받기"],
  },
  {
    eyebrow: "단가표",
    title: "2027년 단가표가 나왔습니다",
    text: "새 단가는 1월 1일 주문부터 적용합니다.",
    cover: { title: "단가표", sub: "2027" },
    actions: ["단가표 보기", "내려받기"],
  },
  {
    eyebrow: "신규 회원",
    title: "첫 주문 배송비 무료",
    text: "가입 후 30일 안의 첫 주문에 적용합니다.",
    cover: { title: "첫 주문", sub: "무료 배송" },
    actions: ["회원 가입", "혜택 안내"],
  },
]

const LABEL = {
  act: {
    "2": "행동 둘",
    "1": "행동 하나",
    "0": "행동 없음",
    link: "판 전체 링크(지금)",
    stretch: "늘린 제목 링크 + 단추 하나",
  },
  eyebrow: { text: "표지 글", tag: "꼬리표 표지", none: "표지 없음" },
  tone: { soft: "옅은 판", action: "action 바탕", dark: "짙은 판" },
  media: {
    end: "끝 칸 그림",
    none: "그림 없음",
    overhang: "끝 칸 걸침",
    bleed: "판 끝까지 그림",
  },
} as const

function Media({ s, i, o }: { s: Slide; i: number; o: Opt }) {
  const bleed = o.media === "bleed"
  return (
    <div className="demo-gap-g6-media" data-media={o.media}>
      <Photo
        src={null}
        alt={o.alt ? `${s.cover.title} 표지` : ""}
        placeholder="tone"
        seed={`g6-${i + 1}`}
        cover={s.cover}
        ratio={bleed ? "fill" : "16:9"}
        radius={bleed ? "none" : "photo"}
      />
    </div>
  )
}

/** 후보 가 — block에 표지 글 · 행동(둘까지) · 그림 자료. 판정 항목 2-7 · 11 · 12의 값을 data-*로 */
function DemoBanner({
  s,
  i,
  o,
  level,
}: {
  s: Slide
  i: number
  o: Opt
  level: 2 | 3
}) {
  if (o.act === "link")
    return (
      <Banner
        title={s.title}
        description={s.text}
        href={HERE(`?at=slide-${i + 1}`)}
        headingLevel={level}
      />
    )
  const H = `h${level}` as const
  const n = o.act === "2" ? 2 : o.act === "0" ? 0 : 1
  const media = !o.shared && o.media !== "none"
  const banner = (
    <div className="demo-gap-g6-box">
      <div
        className="demo-gap-g6-banner"
        data-tone={o.tone}
        data-media={o.shared ? "none" : o.media}
        data-narrow={o.narrow}
        data-title={o.title}
        data-minh={o.minh ? "" : undefined}
        data-shared={o.shared ? "" : undefined}
        data-stretch={o.act === "stretch" ? "" : undefined}
      >
        {o.media === "overhang" && !o.shared && (
          <span className="demo-gap-g6-bg" aria-hidden="true" />
        )}
        <div className="demo-gap-g6-body">
          {o.eyebrow === "text" && (
            <span className="demo-gap-g6-eyebrow">{s.eyebrow}</span>
          )}
          {o.eyebrow === "tag" && (
            <span className="demo-gap-g6-tag">
              <Tag>{s.eyebrow}</Tag>
            </span>
          )}
          <H className="demo-gap-g6-title">
            {o.act === "stretch" ? (
              <Link
                href={HERE(`?at=slide-${i + 1}`)}
                className="demo-gap-g6-stretch"
              >
                {s.title}
              </Link>
            ) : (
              s.title
            )}
          </H>
          <p className="demo-gap-g6-text">{s.text}</p>
          {n > 0 && (
            <div className="demo-gap-g6-actions">
              <ButtonGroup align="start">
                <ButtonLink href={HERE(`?at=main-${i + 1}`)}>
                  {s.actions[0]}
                </ButtonLink>
                {n > 1 && (
                  <ButtonLink
                    variant="secondary"
                    href={HERE(`?at=sub-${i + 1}`)}
                  >
                    {s.actions[1]}
                  </ButtonLink>
                )}
              </ButtonGroup>
            </div>
          )}
        </div>
        {media && <Media s={s} i={i} o={o} />}
      </div>
    </div>
  )
  return o.tone === "dark" ? <Scope mode="dark">{banner}</Scope> : banner
}

/** 잎 D-L1 BannerArt 흉내 — 슬라이드 밖 감싸개에 띄운 그림 하나(옅은 원 + 기울인 표지 셋 · 768 아래 숨김) */
function SharedArt() {
  return (
    <div className="demo-gap-g6-art" aria-hidden="true">
      <span className="demo-gap-g6-art-circle" />
      <span className="demo-gap-g6-covers">
        {SLIDES.map((s, i) => (
          <span key={s.title} className="demo-gap-g6-cover">
            <Photo
              src={null}
              alt=""
              placeholder="tone"
              seed={`g6-${i + 1}`}
              cover={s.cover}
              ratio="2:3"
            />
          </span>
        ))}
      </span>
    </div>
  )
}

function Banners({ o }: { o: Opt }) {
  if (!o.rail) return <DemoBanner s={SLIDES[0]} i={0} o={o} level={2} />
  const rail = (
    <Rail title="안내" itemSize="full" controls="footer">
      {SLIDES.map((s, i) => (
        <DemoBanner key={s.title} s={s} i={i} o={o} level={3} />
      ))}
    </Rail>
  )
  if (!o.shared) return rail
  return (
    <div className="demo-gap-g6-shared">
      {rail}
      <SharedArt />
    </div>
  )
}

function Head({ o }: { o: Opt }) {
  const action = (
    <ButtonLink href={HERE("?at=me")} variant="secondary" fullWidth>
      내 정보
    </ButtonLink>
  )
  if (o.head === "round")
    return (
      <div className="demo-gap-g6-head" data-head="round">
        <span className="demo-gap-g6-face">
          <Avatar name="김담당" />
        </span>
        <span className="demo-gap-g6-name">김담당</span>
        <span className="demo-gap-g6-grade">우수 회원 · 적립 3%</span>
        {action}
      </div>
    )
  return (
    <div className="demo-gap-g6-head" data-head="person">
      <Person name="김담당" description="우수 회원 · 적립 3%" />
      {action}
    </div>
  )
}

function Stats() {
  return (
    <dl className="demo-gap-g6-stats">
      <div>
        <dt>진행 중 주문</dt>
        <dd>3건</dd>
      </div>
      <div>
        <dt>적립금</dt>
        <dd>1,200원</dd>
      </div>
    </dl>
  )
}

function Due({ o }: { o: Opt }) {
  return (
    <div className="demo-gap-g6-due" data-overlap={o.overlap ? "" : undefined}>
      <LinkCard
        href={HERE("?at=due")}
        orientation="horizontal"
        title="겨울 기획 세트"
        description="12월 12일까지"
        media={
          <Photo
            src={null}
            alt=""
            placeholder="tone"
            seed="g6-due"
            cover={{ title: "겨울 기획" }}
            ratio="2:3"
          />
        }
      />
      <ProgressBar size="sm" label="지난 기간" value={60} />
    </div>
  )
}

/** D-L3 옆칸 판 — 항목 8 머리 · 9 걸친 표지 · 10 묶음 */
function Profile({ o }: { o: Opt }) {
  let body: ReactNode
  if (o.nest === "one")
    body = (
      <Panel aria-label="회원 현황">
        <Head o={o} />
        <Divider />
        <h2 className="demo-gap-g6-sub">내 현황</h2>
        <Stats />
        <Divider />
        <h2 className="demo-gap-g6-sub">종료 임박</h2>
        <Due o={o} />
      </Panel>
    )
  else if (o.nest === "inner")
    body = (
      <div className="demo-gap-g6-outer">
        <Head o={o} />
        <h2 className="demo-gap-g6-sub">내 현황</h2>
        <div className="demo-gap-g6-inner">
          <Stats />
        </div>
        <h2 className="demo-gap-g6-sub">종료 임박</h2>
        <Due o={o} />
      </div>
    )
  else
    body = (
      <>
        <Panel aria-label="회원 정보">
          <Head o={o} />
        </Panel>
        <Panel title="내 현황" headingLevel={2}>
          <Stats />
        </Panel>
        <Panel title="종료 임박" headingLevel={2}>
          <Due o={o} />
        </Panel>
      </>
    )
  return <AsidePanel aria-label="회원 현황">{body}</AsidePanel>
}

function Split({ o }: { o: Opt }) {
  return (
    <div className="demo-gap-g6-split">
      <Panel title="추천 상품" headingLevel={2}>
        <p>본문 자리 — 옆칸 판이 본문 옆에 서는 모양을 봅니다.</p>
      </Panel>
      <div className="demo-gap-g6-side">
        <Profile o={o} />
      </div>
    </div>
  )
}

/** 항목 1 이름 — 지금 Banner 두 꼴(strip 사이트 공지 · block 홍보 판)과 가 권고 block을 나란히 */
function Names({ o }: { o: Opt }) {
  return (
    <Stack gap="section">
      <Stack gap="tight">
        <p className="demo-gap-g6-cap">
          지금 Banner strip — 사이트 공지(레퍼런스 넷이 Banner라 부르는 꼴)
        </p>
        <Banner
          variant="strip"
          aria-label="사이트 안내"
          text="12월 24일 0시부터 2시까지 점검합니다"
          action={{ label: "자세히", href: HERE("?at=notice") }}
        />
      </Stack>
      <Stack gap="tight">
        <p className="demo-gap-g6-cap">지금 Banner block — 홍보 판</p>
        <Banner
          title={SLIDES[0].title}
          description={SLIDES[0].text}
          href={HERE("?at=slide-1")}
        />
      </Stack>
      <Stack gap="tight">
        <p className="demo-gap-g6-cap">
          가 권고 block — 이름을 가르면 이 꼴이 CalloutCard 또는 MediaCard
        </p>
        <DemoBanner s={SLIDES[0]} i={0} o={o} level={2} />
      </Stack>
    </Stack>
  )
}

export function G6({ q }: { q: GapQuery }) {
  const look = pick(q.look, LOOK)
  const v = (k: string) => q[k] ?? LOOKS[look][k]
  const alt = v("alt") === "1"
  const narrow = pick(v("narrow"), NARROW)
  const o: Opt = {
    part: pick(q.part, PART),
    act: pick(v("act"), ACT),
    eyebrow: pick(v("eyebrow"), EYEBROW),
    tone: pick(v("tone"), TONE),
    media: pick(v("media"), MEDIA),
    // auto(항목 6 권고) — 장식 그림이면 숨기고 뜻 있는 그림(alt=1)이면 쌓는다
    narrow: narrow === "auto" ? (alt ? "stack" : "hide") : narrow,
    alt,
    rail: v("rail") !== "0",
    shared: v("art") === "shared",
    title: pick(v("title"), TITLE),
    minh: v("minh") === "1",
    head: pick(v("head"), HEAD),
    overlap: v("overlap") === "1",
    nest: pick(v("nest"), NEST),
  }
  const desc =
    o.act === "link"
      ? "지금 Banner block — 표지 글 · 그림 · 행동 자리가 없습니다"
      : [
          LABEL.act[o.act],
          LABEL.eyebrow[o.eyebrow],
          LABEL.tone[o.tone],
          o.shared ? "슬라이드 밖 그림 하나" : LABEL.media[o.media],
          o.narrow === "stack" ? "좁으면 그림 쌓음" : "좁으면 그림 숨김",
        ].join(" · ")
  return (
    <PlainFrame>
      <OverviewPage
        width="full"
        header={{ title: "G6 Banner 자리", description: desc }}
      >
        {o.part === "name" ? (
          <Names o={o} />
        ) : (
          <Stack gap="section">
            {o.part !== "aside" && <Banners o={o} />}
            {o.part !== "banner" && <Split o={o} />}
          </Stack>
        )}
      </OverviewPage>
    </PlainFrame>
  )
}
