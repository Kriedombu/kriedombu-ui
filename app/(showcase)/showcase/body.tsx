"use client"

import { type ReactNode, useState } from "react"

import {
  BottomSheet,
  BulletList,
  Button,
  ButtonLink,
  CardGrid,
  DetailList,
  Field,
  LinkCard,
  Panel,
  Price,
  Row,
  Scope,
  SectionHead,
  SegmentedControl,
  Select,
  Stack,
  StatTiles,
  StatusBadge,
  TextLink,
  type Density,
  type Radius,
  useTheme,
} from "kriedombu-ui"

import SEEDS from "../../_themes/seeds.json"
import { ExampleThumb } from "./example-thumb"
import { Gallery } from "./gallery"
import { partsHref } from "../parts/path"

export type Counts = {
  parts: number
  pageTemplates: number
  frameTemplates: number
  examples: number
  layers: readonly { name: string; en: string; count: number }[]
}
export type ExampleCard = {
  slug: string
  title: string
  template: string
  frame: string
  parts: readonly string[]
}

const DEFAULT = "default"
const THEMES = [
  { value: DEFAULT, label: "기본" },
  { value: "web", label: "웹" },
  { value: "admin", label: "어드민" },
  ...SEEDS.map((s) => ({ value: s.id, label: `시드 — ${s.name}` })),
]
const MODES = [
  { value: "system", label: "시스템" },
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
]
const DENSITIES = [
  { value: "compact", label: "촘촘" },
  { value: "regular", label: "보통" },
  { value: "roomy", label: "넉넉" },
]
const RADII = [
  { value: "base", label: "기본" },
  { value: "up", label: "크게" },
]

/** 쇼케이스 본문 — 보기 막대 하나가 대표 조합 · 갤러리 · 예제 카드를 같은 Scope 값으로 바꾼다(결정 203 — 헤더에는 보기 설정을 두지 않음 · 결정 204 — 소개 7:5) */
export function ShowcaseBody({
  counts,
  examples,
}: {
  counts: Counts
  examples: readonly ExampleCard[]
}) {
  const [theme, setTheme] = useState<string>(DEFAULT)
  // 모드는 페이지 전체(문서 루트) — Scope mode는 바탕을 칠하지 않아(영역용) 밝은 바탕에 밝은 글이 된다
  const { mode, setMode } = useTheme()
  const [density, setDensity] = useState<Density>("regular")
  const [radius, setRadius] = useState<Radius>("base")
  const controls = (
    <Row gap="card" isWrap align="end">
      <Select
        label="테마"
        width="fit"
        options={THEMES}
        value={theme}
        onChange={(v) => setTheme(String(v))}
      />
      <SegmentedControl
        label="모드"
        options={MODES}
        value={mode}
        onChange={(v) => setMode(v as typeof mode)}
      />
      <SegmentedControl
        label="밀도"
        options={DENSITIES}
        value={density}
        onChange={(v) => setDensity(v as Density)}
      />
      <SegmentedControl
        label="radius"
        options={RADII}
        value={radius}
        onChange={(v) => setRadius(v as Radius)}
      />
    </Row>
  )
  // 보기 설정이 바꾸는 영역 — 대표 조합 · 갤러리 · 예제 카드(소개 글 · 단계 수는 밖)
  const scoped = (children: ReactNode) => (
    <Scope
      theme={theme === DEFAULT ? undefined : theme}
      density={density}
      radius={radius}
    >
      {children}
    </Scope>
  )
  return (
    <Stack gap="section">
      {/* 소개 7:5(결정 204) — 왼쪽 7 소개 글 · 오른쪽 5 대표 조합과 규모. 1024 아래는 한 열(소개 → 조합).
          OverviewPage hero는 그림만 받아(media.src) 오른쪽에 컴포넌트를 둘 수 없다 → 쇼케이스 레이어에서 조합(패키지는 그대로) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Stack gap="card">
            <SectionHead
              title="kriedombu-ui"
              level={1}
              description="React 디자인 시스템입니다. 디자인 규칙을 정해 두는 데서 끝나지 않고, 코드로 지키게 합니다. 이 페이지의 컴포넌트는 그림이 아니라 패키지 컴포넌트를 그대로 그린 것입니다."
            />
            <Row gap="item">
              <ButtonLink href="#gallery">컴포넌트 보기</ButtonLink>
              <ButtonLink href="/guide" variant="outline">
                가이드
              </ButtonLink>
            </Row>
            <BulletList
              items={[
                "값은 Radix Themes · 쓰는 규칙은 Carbon · 동작은 WAI-ARIA APG",
                "접근성 WCAG 2.2 AA — axe와 키보드 테스트",
                "chromium · firefox · webkit에서 같은 테스트",
                "토큰 형식은 DTCG 2025.10",
              ]}
            />
          </Stack>
        </div>
        <div className="lg:col-span-5">
          {scoped(
            <Stack gap="card">
              <Panel
                title="대표 조합 — 주문서"
                headingLevel={2}
                actions={<StatusBadge tone="info">작성 중</StatusBadge>}
              >
                <Stack gap="item">
                  <Field label="받는 곳" name="to" defaultValue="나란상사" />
                  <SegmentedControl
                    label="배송"
                    name="ship"
                    options={[
                      { value: "parcel", label: "택배" },
                      { value: "pickup", label: "방문 수령" },
                    ]}
                    defaultValue="parcel"
                  />
                  <Price value="128,000원" note="부가세 포함" />
                  <Button>주문하기</Button>
                </Stack>
              </Panel>
              {/* 규모 — StatTiles는 이 칸(5) 너비에서 한 열로 쌓여 소개 줄이 길어진다 → 이름 · 값 목록 */}
              <Panel title="규모" headingLevel={2}>
                <DetailList
                  items={[
                    { label: "컴포넌트", value: `${counts.parts}개` },
                    {
                      label: "페이지 템플릿",
                      value: `${counts.pageTemplates}개`,
                    },
                    {
                      label: "셸 템플릿",
                      value: `${counts.frameTemplates}개`,
                    },
                    { label: "예제 페이지", value: `${counts.examples}개` },
                  ]}
                />
              </Panel>
            </Stack>
          )}
        </div>
      </div>
      {/* 보기 설정 — 640부터는 패널, 그 아래는 [보기 설정] 버튼 → BottomSheet(결정 203). 같은 상태를 쓴다 */}
      <div className="hidden sm:block">
        <Panel title="보기 설정" headingLevel={2}>
          {controls}
        </Panel>
      </div>
      <div className="sm:hidden">
        <BottomSheet
          trigger={<Button variant="outline">보기 설정</Button>}
          title="보기 설정"
        >
          {controls}
        </BottomSheet>
      </div>
      {scoped(
        <Stack gap="section">
          <Stack gap="card">
            <SectionHead
              id="gallery"
              title="컴포넌트"
              level={2}
              description="패키지 컴포넌트를 그대로 그립니다. 위 보기 설정을 바꾸면 함께 바뀝니다."
            />
            <Gallery />
          </Stack>
          <Stack gap="card">
            <SectionHead
              id="examples"
              title="템플릿과 예제 페이지"
              level={2}
              description="페이지 템플릿마다 실제 내용을 넣은 예제 페이지입니다. 누르면 그 페이지가 열립니다."
            />
            {/* 카드 칸 = LinkCard + 그 형제 미리보기(결정 204 — iframe은 링크 밖 · LinkCard 미리보기 자리는 빈 16:9 · 미리보기가 그 위에 겹침) */}
            <CardGrid photoRatio="16:9" size="lg">
              {examples.map((e) => (
                <div key={e.slug} className="relative h-full">
                  <LinkCard
                    href={`/examples/${e.slug}`}
                    eyebrow={`${e.template} · 셸 ${e.frame}`}
                    title={e.title}
                    description={e.parts.join(" · ")}
                    media={<div className="aspect-video" />}
                  />
                  <ExampleThumb slug={e.slug} title={e.title} />
                </div>
              ))}
            </CardGrid>
            <Row gap="tight" isWrap>
              셸 템플릿:
              <TextLink href="/parts/site-frame">SiteFrame</TextLink>
              <TextLink href="/parts/admin-frame">AdminFrame</TextLink>
              <TextLink href="/parts/plain-frame">PlainFrame</TextLink>
            </Row>
          </Stack>
        </Stack>
      )}
      <Stack gap="card">
        <SectionHead
          id="layers"
          title="Atomic Design 단계"
          level={2}
          description="모든 컴포넌트와 화면을 다섯 단계 중 하나에 둡니다."
        />
        <StatTiles
          label="단계별 수"
          tiles={counts.layers.map((l) => ({
            id: l.en,
            label: `${l.name} (${l.en})`,
            value: l.count,
            // 결정 206 — 모양 · 배치는 그대로, 그 단계를 건 컴포넌트 목록으로 가는 링크만
            href: partsHref({ layer: l.en.toLowerCase() }),
          }))}
        />
      </Stack>
    </Stack>
  )
}
