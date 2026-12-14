"use client"

import { useState } from "react"

import {
  BottomSheet,
  Button,
  CardGrid,
  Columns,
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

/** 쇼케이스 본문 — 보기 막대 하나가 아래 대표 조합 · 갤러리 · 예제 카드를 Scope 하나로 바꾼다(결정 203 — 헤더에는 보기 설정을 두지 않음) */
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
  return (
    <Stack gap="section">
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
      <Scope
        theme={theme === DEFAULT ? undefined : theme}
        density={density}
        radius={radius}
      >
        <Stack gap="section">
          <Columns count={2}>
            <StatTiles
              label="구성"
              tiles={[
                { id: "parts", label: "컴포넌트", value: counts.parts },
                {
                  id: "page-templates",
                  label: "페이지 템플릿",
                  value: counts.pageTemplates,
                },
                {
                  id: "frame-templates",
                  label: "셸 템플릿",
                  value: counts.frameTemplates,
                },
                {
                  id: "examples",
                  label: "예제 페이지",
                  value: counts.examples,
                },
              ]}
            />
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
          </Columns>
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
            <CardGrid photoRatio="16:9" size="lg">
              {examples.map((e) => (
                <LinkCard
                  key={e.slug}
                  href={`/examples/${e.slug}`}
                  eyebrow={`${e.template} · 셸 ${e.frame}`}
                  title={e.title}
                  description={e.parts.join(" · ")}
                  media={<ExampleThumb slug={e.slug} title={e.title} />}
                />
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
      </Scope>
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
          }))}
        />
      </Stack>
    </Stack>
  )
}
