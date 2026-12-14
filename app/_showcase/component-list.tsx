"use client"

// 컴포넌트 목록 본문(설계 4절 · 시안 components.html) — 「이 목록에서 찾기」 · 「단계」 필터 + 기능 그룹 15 카드.
// 거르기는 브라우저에서(125개가 다 와 있음) · 주소 ?q · ?layer와 맞춤(옛 /parts?layer= 308이 그대로 넘어옴 — 설계 1-3).
// 서버 렌더(정적)는 거르지 않은 목록 — useSearchParams는 Suspense 안에서만 읽고, 그 바깥 대체 화면이 같은 목록이다
import Image from "next/image"
import { Suspense, useState, type ReactNode } from "react"
import { useSearchParams } from "next/navigation"

import {
  ButtonLink,
  CardGrid,
  EmptyState,
  FilterBar,
  FilterPick,
  LinkCard,
  SearchField,
  SectionHead,
  Stack,
  Truncate,
} from "kriedombu-ui"

export type ListItem = {
  slug: string
  href: string
  /** 영문 첫 이름 */
  name: string
  /** 한글 이름(레지스트리 title) */
  ko: string
  layer: string
  summary: string
  /** 찾기 비교 글(소문자) — 행의 모든 이름 · 한글 이름 · 한 줄 설명 · HeroUI 이름 */
  hay: string
}
export type ListGroup = {
  /** 앵커(상세 경로 줄의 그룹 링크 · /components#group-n) */
  id: string
  name: string
  note: string
  items: ListItem[]
}

/** 주소 값(영문) ↔ 단계 이름 — 옛 목록 주소는 영문을 썼다 */
const LAYER_OPTIONS = [
  { value: "atoms", label: "원자" },
  { value: "molecules", label: "분자" },
  { value: "organisms", label: "유기체" },
] as const

const layerValue = (v: string | null) =>
  LAYER_OPTIONS.find((o) => o.value === v || o.label === v)?.value ?? null
const layerLabel = (v: string | null) =>
  LAYER_OPTIONS.find((o) => o.value === v)?.label

/** 미리보기 그림 — 실제 컴포넌트를 렌더해 찍은 것(scripts/showcase-pv.mjs shoot · 라이트 · 다크). 장식이라 alt="" — 이름 · 설명은 카드 글이 맡는다 */
function Preview({ slug }: { slug: string }) {
  const src = `/showcase/pv/card-${slug}`
  return (
    <span className="sc-pv">
      <Image
        unoptimized
        src={`${src}.png`}
        alt=""
        width={340}
        height={226}
        loading="lazy"
        className="sc-pv-l"
      />
      <Image
        unoptimized
        src={`${src}-dark.png`}
        alt=""
        width={340}
        height={226}
        loading="lazy"
        className="sc-pv-d"
      />
    </span>
  )
}

const card = (p: ListItem) => (
  <LinkCard
    key={p.slug}
    href={p.href}
    title={p.name}
    eyebrow={`${p.ko} · ${p.layer}`}
    description={
      <Truncate lines={3} title={null}>
        {p.summary}
      </Truncate>
    }
    media={<Preview slug={p.slug} />}
  />
)

type ListProps = {
  /** 페이지 헤더(PageHead) — 필터 줄과 한 덩어리로 붙인다 */
  head: ReactNode
  groups: readonly ListGroup[]
}

function Body({
  head,
  groups,
  urlQ,
  urlLayer,
}: ListProps & {
  urlQ: string
  urlLayer: string | null
}) {
  const [q, setQ] = useState(urlQ)
  const [layer, setLayer] = useState(urlLayer)
  // 주소가 밖에서 바뀌면(사이드바 「모든 컴포넌트」 · 빈 결과의 「모든 컴포넌트 보기」 · 뒤로) 따라간다.
  // 아래 sync가 바꾼 주소는 지금 상태와 같아서 그대로(렌더 중 상태 맞추기 — React 문서 「Adjusting some state when a prop changes」)
  const [seen, setSeen] = useState({ q: urlQ, layer: urlLayer })
  if (seen.q !== urlQ || seen.layer !== urlLayer) {
    setSeen({ q: urlQ, layer: urlLayer })
    setQ(urlQ)
    setLayer(urlLayer)
  }

  /** 주소만 바꾼다(다시 그리지 않음 · 뒤로 기록을 늘리지 않음) — 공유 · 새로고침 때 같은 거르기 */
  const sync = (nq: string, nl: string | null) => {
    const sp = new URLSearchParams(window.location.search)
    if (nq) sp.set("q", nq)
    else sp.delete("q")
    if (nl) sp.set("layer", nl)
    else sp.delete("layer")
    const s = sp.toString()
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${s ? `?${s}` : ""}${window.location.hash}`
    )
  }

  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const want = layerLabel(layer)
  const shown = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (p) =>
          (!want || p.layer === want) && words.every((w) => p.hay.includes(w))
      ),
    }))
    .filter((g) => g.items.length > 0)
  const count = shown.reduce((n, g) => n + g.items.length, 0)
  const filtered = words.length > 0 || want !== undefined

  return (
    <Stack gap="section">
      <Stack gap="card">
        {head}
        <FilterBar label="컴포넌트 목록 필터">
          <SearchField
            label="이 목록에서 찾기"
            placeholder="이 목록에서 찾기"
            value={q}
            onSearch={(v) => {
              setQ(v)
              sync(v, layer)
            }}
            resultText={filtered ? `${count}개` : undefined}
            name="q"
            action="/components"
            keep={{ layer: layer ?? undefined }}
          />
          <FilterPick
            label="단계"
            options={LAYER_OPTIONS}
            value={layer}
            onChange={(v) => {
              setLayer(v)
              sync(q, v)
            }}
          />
        </FilterBar>
      </Stack>
      {count === 0 ? (
        <EmptyState
          title="맞는 컴포넌트가 없습니다"
          description="찾는 글을 줄이거나 단계 필터를 해제해 보세요."
          actions={
            <ButtonLink href="/components" variant="secondary">
              모든 컴포넌트 보기
            </ButtonLink>
          }
        />
      ) : (
        shown.map((g) => (
          <section key={g.name} id={g.id}>
            <Stack gap="item">
              <SectionHead
                title={g.name}
                description={`${g.items.length}개 · ${g.note}`}
              />
              <div className="sc-wide-only sc-cards">
                <CardGrid size="lg">{g.items.map(card)}</CardGrid>
              </div>
              <div className="sc-narrow-only">
                <CardGrid orientation="horizontal">
                  {g.items.map(card)}
                </CardGrid>
              </div>
            </Stack>
          </section>
        ))
      )}
    </Stack>
  )
}

function WithParams(props: ListProps) {
  const sp = useSearchParams()
  return (
    <Body
      {...props}
      urlQ={sp.get("q") ?? ""}
      urlLayer={layerValue(sp.get("layer"))}
    />
  )
}

export function ComponentList(props: ListProps) {
  return (
    <Suspense fallback={<Body {...props} urlQ="" urlLayer={null} />}>
      <WithParams {...props} />
    </Suspense>
  )
}
