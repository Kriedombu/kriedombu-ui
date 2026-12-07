"use client"

// G27 두 톤 판(옅은 바탕 묶음 안 흰 판) 후보(docs/빈틈-G15-G27-조사.md G27 「판정 항목과 그리는 법」) — 자리는 D-L3 꼴 셋:
//   옆칸 「내 현황」(Split aside 256 안 AsidePanel) · 본문 「내 현황」(사람 | 숫자 칸 넷) · 신청 칸(ChoiceCard 셋 + 단추)
// 흉내(이음 CSS ../g27.css — 판정 뒤 걷는다):
//   flat 가 — 지금: 바깥 Panel 하나 · 안은 평평한 배치(틈 · 선)
//   well 나 — div.demo-gap-g27-well(옅은 바탕 · 테두리 없음 · 안쪽 --kui-card-p — 바깥은 표면이 아님 · Atlassian sunken) 안 Panel(흰 판)
//   layer 다 — Panel 안 Panel에 바깥만 옅은 바탕(Carbon layer 01 → 02 번갈음). 안쪽 판의 선은 지금 문맥 층(F2)이 뗀다.
//     렌더 검사 「표면 안 표면」이 날 꼴 — 판정용 그림이라 둔다(앞 묶음 G6 nest=inner 선례)
// 질의(모르는 값은 첫 값 = 권고):
//   k=flat|well|layer — 판정 1(flat = 지금)
//   where=new|panel|aside — 판정 2(k=well일 때): new 새 묶음 부품(그림 = well) · panel Panel tone="sunken"(바깥이 Panel 갈래라 바깥 선이 남음 — 그림 = layer 한 단) ·
//     aside AsidePanel tone(옆칸만 우물 · 본문 「내 현황」 · 신청 칸은 평평 그대로)
//   bg=panel|sel|background — 판정 3 바깥 바탕 · edge=off|on — 판정 4 안쪽 흰 판 선(off = 문맥 층처럼 선 색을 투명으로) ·
//   r=card|concentric — 판정 5(card 바깥 · 안 모두 --kui-card-r · concentric 바깥 = 안 + 안쪽 여백)
//   part=all|aside|main|apply — 그릴 자리
import {
  AsidePanel,
  Button,
  ChoiceCard,
  OverviewPage,
  Panel,
  Person,
  PlainFrame,
  SectionHead,
  Split,
  Stack,
} from "kriedombu-ui"
import type { ReactNode } from "react"

import "../g27.css"
import type { GapQuery } from "./slugs"

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const K = ["flat", "well", "layer"] as const
const WHERE = ["new", "panel", "aside"] as const
const BG = ["panel", "sel", "background"] as const
const EDGE = ["off", "on"] as const
const R = ["card", "concentric"] as const
const PART = ["all", "aside", "main", "apply"] as const

type Look = "flat" | "well" | "layer"
type Opt = {
  bg: (typeof BG)[number]
  edge: (typeof EDGE)[number]
  r: (typeof R)[number]
}

const STATS = [
  { label: "진행 중", value: "2 / 3개", note: "1개 더 신청할 수 있습니다" },
  { label: "종료 임박", value: "1개", note: "내일 끝나는 신청" },
  { label: "지난 신청", value: "2개", note: "종료 · 취소 · 만료" },
  { label: "등급", value: "기본 등급", note: "기한 7일 · 일반 단위" },
] as const

const LABEL = {
  flat: "가 평평 그대로(지금 — 카드 안 카드 금지)",
  well: "나 우물 묶음(바깥은 표면이 아님) 안 흰 판",
  layer: "다 Carbon 층 모델(Panel 안 Panel · 바깥만 옅은 바탕)",
} as const

/** 숫자 칸 하나 — 평평하면 글만, 두 톤이면 흰 판 */
function Stat({ s, card }: { s: (typeof STATS)[number]; card: boolean }) {
  const body = (
    <div className="demo-gap-g27-stat">
      <span className="demo-gap-g27-stat-label">{s.label}</span>
      <span className="demo-gap-g27-stat-value">{s.value}</span>
      <span className="demo-gap-g27-stat-note">{s.note}</span>
    </div>
  )
  return card ? <Panel as="div">{body}</Panel> : body
}

/** 묶음 — flat은 Panel 하나 · well은 우물 div · layer는 옅은 바탕 Panel. 안의 자식은 look에 따라 흰 판 여부를 정한다 */
function Group({
  look,
  o,
  title,
  label,
  children,
}: {
  look: Look
  o: Opt
  title?: string
  label?: string
  children: ReactNode
}) {
  if (look === "flat")
    return (
      <Panel
        title={title}
        headingLevel={3}
        aria-label={title ? undefined : label}
      >
        {children}
      </Panel>
    )
  const head = title ? <h3 className="demo-gap-g27-title">{title}</h3> : null
  if (look === "well")
    return (
      <section
        className="demo-gap-g27-well"
        aria-label={title ?? label}
        data-bg={o.bg}
        data-edge={o.edge}
        data-r={o.r}
      >
        {head}
        {children}
      </section>
    )
  return (
    <div
      className="demo-gap-g27-layer"
      data-bg={o.bg}
      data-edge={o.edge}
      data-r={o.r}
    >
      <Panel
        title={title}
        headingLevel={3}
        aria-label={title ? undefined : label}
      >
        {children}
      </Panel>
    </div>
  )
}

function Who() {
  return <Person name="김가온" description="기본 등급" />
}

/** 옆칸 「내 현황」 — AsidePanel 256 */
function AsideScene({ look, o }: { look: Look; o: Opt }) {
  const two = look !== "flat"
  return (
    <Split layout="aside" asideWidth={256}>
      <Panel title="진행 중 신청" headingLevel={3}>
        <p>본문 자리 — 옆칸 묶음이 본문 옆에 서는 모양을 봅니다.</p>
      </Panel>
      <AsidePanel aria-label="회원 현황">
        <Group look={look} o={o} label="내 현황">
          {two ? (
            <>
              <Panel as="div">
                <Who />
              </Panel>
              <Panel as="div">
                <div className="demo-gap-g27-pair">
                  <Stat s={STATS[0]} card={false} />
                  <Stat s={STATS[1]} card={false} />
                </div>
              </Panel>
            </>
          ) : (
            <>
              <Who />
              <div className="demo-gap-g27-pair">
                <Stat s={STATS[0]} card={false} />
                <Stat s={STATS[1]} card={false} />
              </div>
            </>
          )}
        </Group>
      </AsidePanel>
    </Split>
  )
}

/** 본문 「내 현황」 — 사람 | 숫자 칸 넷 */
function MainScene({ look, o }: { look: Look; o: Opt }) {
  return (
    <Group look={look} o={o} label="내 현황">
      <div className="demo-gap-g27-mainbox">
        <div className="demo-gap-g27-main">
          <div className="demo-gap-g27-who">
            <Who />
          </div>
          <div className="demo-gap-g27-stats">
            {STATS.map((s) => (
              <Stat key={s.label} s={s} card={look !== "flat"} />
            ))}
          </div>
        </div>
      </div>
    </Group>
  )
}

/** 신청 칸 — ChoiceCard 셋 + 단추 */
function ApplyScene({ look, o }: { look: Look; o: Opt }) {
  const form = (
    <>
      <ChoiceCard
        label="신청 기간"
        defaultValue="7"
        options={[
          { value: "7", title: "7일", description: "기본 등급 기한" },
          { value: "14", title: "14일", description: "한 번 늘린 기한" },
          { value: "30", title: "30일", description: "우수 등급만" },
        ]}
      />
      <Button>신청하기</Button>
    </>
  )
  if (look === "flat")
    return (
      <Panel title="신청" headingLevel={3}>
        {form}
      </Panel>
    )
  return (
    <Group look={look} o={o} label="신청">
      <Panel title="신청" headingLevel={3}>
        {form}
      </Panel>
    </Group>
  )
}

export function G27({ q }: { q: GapQuery }) {
  const k = pick(q.k, K)
  const where = pick(q.where, WHERE)
  const part = pick(q.part, PART)
  const o: Opt = {
    bg: pick(q.bg, BG),
    edge: pick(q.edge, EDGE),
    r: pick(q.r, R),
  }
  // 판정 2: panel(Panel tone) = 바깥이 Panel 갈래 — 그림은 layer 한 단 · aside(AsidePanel tone) = 옆칸만 두 톤
  const base: Look = k === "well" && where === "panel" ? "layer" : k
  const asideLook: Look = base
  const restLook: Look = k === "well" && where === "aside" ? "flat" : base
  const desc = [
    LABEL[k],
    k === "well"
      ? where === "new"
        ? "갈래 자리 새 묶음 부품"
        : where === "panel"
          ? "갈래 자리 Panel tone(바깥 선 남음)"
          : "갈래 자리 AsidePanel tone(옆칸만)"
      : null,
    k === "flat" ? null : `바깥 바탕 --${o.bg}`,
    k === "flat"
      ? null
      : o.edge === "off"
        ? "안쪽 흰 판 선 뗌"
        : "안쪽 흰 판 선 둠",
    k === "flat"
      ? null
      : o.r === "card"
        ? "모서리 모두 --kui-card-r"
        : "동심 모서리",
  ]
    .filter(Boolean)
    .join(" · ")
  return (
    <PlainFrame>
      <OverviewPage header={{ title: "G27 두 톤 판", description: desc }}>
        <Stack gap="section">
          {(part === "all" || part === "aside") && (
            <Stack gap="item">
              <SectionHead title="옆칸 「내 현황」" level={2} />
              <AsideScene look={asideLook} o={o} />
            </Stack>
          )}
          {(part === "all" || part === "main") && (
            <Stack gap="item">
              <SectionHead title="본문 「내 현황」" level={2} />
              <MainScene look={restLook} o={o} />
            </Stack>
          )}
          {(part === "all" || part === "apply") && (
            <Stack gap="item">
              <SectionHead title="신청 칸" level={2} />
              <ApplyScene look={restLook} o={o} />
            </Stack>
          )}
        </Stack>
      </OverviewPage>
    </PlainFrame>
  )
}
