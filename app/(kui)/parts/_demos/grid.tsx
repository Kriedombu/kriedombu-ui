import {
  Button,
  CardGrid,
  Columns,
  Container,
  FilterToggle,
  LinkCard,
  Panel,
  Photo,
  ProductCard,
  Split,
} from "kriedombu-ui"

import { Section } from "./_section"

/** 가로 카드 — 이름 한 줄 · 두 줄 섞음 */
const LINES = [
  ["겨울 담요 세트", "침구"],
  ["도톰한 양면 극세사 담요와 베개 덮개 한 쌍 묶음", "침구 · 묶음"],
  ["면 수건 10장", "욕실"],
  ["유리 보관 용기", "주방"],
  ["스테인리스 이중 보온 텀블러 500ml 두 개 묶음", "주방 · 묶음"],
] as const

const WIDTHS = [1168, 1024, 1023, 928, 788, 640, 639, 500, 481, 480, 328, 288]
const CARD = {
  minHeight: 48,
  padding: 8,
  background: "var(--surface-secondary)",
  borderRadius: 4,
  minWidth: 0,
} as const
const Card = ({ n }: { n: number }) => <div style={CARD}>카드 {n}</div>

/** 넓은 영역을 담는 가로 스크롤 영역 */
function Wide({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div
      className="demo-scroll"
      data-scroll-x=""
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      {children}
    </div>
  )
}

export default function GridDemo() {
  return (
    <>
      {(["lg", "md", "sm"] as const).map((size) => (
        <Section
          key={size}
          id={`cards-${size}`}
          title={`CardGrid ${size} — 부모 너비마다`}
        >
          <Wide label={`카드 그리드 ${size}`}>
            {WIDTHS.map((w) => (
              <div key={w} style={{ width: w }}>
                <CardGrid size={size} data-testid={`g-${size}-${w}`}>
                  {Array.from({ length: 8 }, (_, i) => (
                    <Card key={i} n={i + 1} />
                  ))}
                </CardGrid>
              </div>
            ))}
          </Wide>
        </Section>
      ))}
      <Section
        id="card-variant"
        title="카드 variant와 그리드 gap — flush 열 16 · 행 max(--card-p, 16) · inset 그 0.75"
      >
        <div style={{ display: "grid", gap: 24 }}>
          {(["flush", "inset"] as const).map((v) => (
            <CardGrid key={v} size="sm" cardVariant={v} data-testid={`cv-${v}`}>
              {Array.from({ length: 8 }, (_, i) => (
                <ProductCard
                  key={i}
                  href={`#cv-${v}-${i + 1}`}
                  name={`${v} 상품 ${i + 1}`}
                  photo={{ src: null }}
                />
              ))}
            </CardGrid>
          ))}
        </div>
      </Section>
      <Section id="few" title="카드 두 장 — 늘어나지 않음">
        <CardGrid data-testid="few" aria-label="추천 상품">
          <Card n={1} />
          <Card n={2} />
        </CardGrid>
      </Section>
      <Section
        id="card-horizontal"
        title="가로 카드 그리드 orientation=horizontal — 최소 열 너비 256(1168 네 열 · 928 세 열 · 500 · 328 한 열) · 틈은 세로와 같음 · 카드는 방향을 적지 않음"
      >
        <Wide label="가로 카드 그리드">
          {[1168, 928, 500, 328].map((w) => (
            <div key={w} style={{ width: w }}>
              <CardGrid orientation="horizontal" data-testid={`h-${w}`}>
                {LINES.map(([name, eyebrow], i) => (
                  <ProductCard
                    key={i}
                    href={`#h-${w}-${i + 1}`}
                    name={name}
                    eyebrow={eyebrow}
                    media={
                      <Photo
                        src={null}
                        alt=""
                        ratio="2:3"
                        placeholder="tone"
                        seed={`grid-h-${i + 1}`}
                      />
                    }
                  />
                ))}
              </CardGrid>
            </div>
          ))}
        </Wide>
        <CardGrid
          orientation="horizontal"
          cardVariant="inset"
          data-testid="h-link"
        >
          {LINES.slice(0, 3).map(([name, eyebrow], i) => (
            <LinkCard
              key={i}
              href={`#h-link-${i + 1}`}
              title={name}
              eyebrow={eyebrow}
              media={
                <Photo
                  src={null}
                  alt=""
                  ratio="2:3"
                  placeholder="tone"
                  seed={`grid-hl-${i + 1}`}
                />
              }
            />
          ))}
        </CardGrid>
      </Section>
      <Section
        id="columns"
        title="Columns — panel 640 · field 560 · section 760"
      >
        <Wide label="같은 너비 열">
          {(
            [
              ["panel", 639],
              ["panel", 640],
              ["field", 559],
              ["field", 560],
              ["section", 759],
              ["section", 760],
            ] as const
          ).map(([kind, w]) => (
            <div key={`${kind}${w}`} style={{ width: w }}>
              <Columns kind={kind} data-testid={`col-${kind}-${w}`}>
                <Card n={1} />
                <Card n={2} />
              </Columns>
            </div>
          ))}
          <div style={{ width: 900 }}>
            <Columns count={3} data-testid="col-3">
              <Card n={1} />
              <Card n={2} />
              <Card n={3} />
            </Columns>
          </div>
        </Wide>
      </Section>
      <Section
        id="columns-props"
        title="Columns collapseBelow · gap — 임계값 480 · 사이 section(479 한 열 · 480 두 열)"
      >
        <Wide label="임계값과 사이를 고른 열">
          {[479, 480].map((w) => (
            <div key={w} style={{ width: w }}>
              <Columns
                collapseBelow={480}
                gap="section"
                data-testid={`colp-${w}`}
              >
                <Card n={1} />
                <Card n={2} />
              </Columns>
            </div>
          ))}
        </Wide>
      </Section>
      <Section
        id="columns-align"
        title="Columns align — start 내용 높이(기본) · stretch 한 줄 패널 높이를 맞춤(칸 바로 아래 패널 · 감싼 칸 하나 안의 패널)"
      >
        <div style={{ display: "grid", gap: 24, width: "min(700px, 100%)" }}>
          {(["start", "stretch"] as const).map((a) => (
            <Columns key={a} align={a} data-testid={`cola-${a}`}>
              <Panel title="짧은 안내">한 줄입니다.</Panel>
              <Panel title="긴 안내">
                첫째 줄입니다.
                <br />
                둘째 줄입니다.
                <br />
                셋째 줄입니다.
                <br />
                넷째 줄입니다.
              </Panel>
            </Columns>
          ))}
          <Columns align="stretch" data-testid="cola-wrap">
            <div>
              <Panel title="감싼 칸">한 줄입니다.</Panel>
            </div>
            <div>
              <Panel title="감싼 긴 칸">
                첫째 줄입니다.
                <br />
                둘째 줄입니다.
                <br />
                셋째 줄입니다.
              </Panel>
            </div>
          </Columns>
        </div>
      </Section>
      <Section
        id="split"
        title="Split — aside 800 · 256 · 왼쪽(시작) 사이드 영역 asideAt=start(800 · 쌓이면 제 너비 그대로 시작선) · half 760 · 1024 · 빈 사이드 열"
      >
        <Wide label="두 열">
          {[799, 800].map((w) => (
            <div key={w} style={{ width: w }}>
              <Split data-testid={`aside-${w}`}>
                <Card n={1} />
                <Card n={2} />
              </Split>
            </div>
          ))}
          <div style={{ width: 900 }}>
            <Split asideWidth={256} data-testid="aside-256">
              <Card n={1} />
              <Card n={2} />
            </Split>
          </div>
          {[759, 760, 1024].map((w) => (
            <div key={w} style={{ width: w }}>
              <Split layout="half" data-testid={`half-${w}`}>
                <Card n={1} />
                <Card n={2} />
              </Split>
            </div>
          ))}
          {[799, 800].map((w) => (
            <div key={`s${w}`} style={{ width: w }}>
              <Split asideAt="start" data-testid={`start-${w}`}>
                <Card n={1} />
                <Card n={2} />
              </Split>
            </div>
          ))}
          {[799, 900].map((w) => (
            <div key={`s256-${w}`} style={{ width: w }}>
              <Split
                asideAt="start"
                asideWidth={256}
                data-testid={`start-256-${w}`}
              >
                <Card n={1} />
                <Card n={2} />
              </Split>
            </div>
          ))}
          <div style={{ width: 900 }}>
            <Split data-testid="aside-empty">
              <Card n={1} />
              {null}
            </Split>
          </div>
        </Wide>
      </Section>
      <Section
        id="split-filter"
        title="Split filter — 왼쪽 필터 열 208 + 32 · 열 오른쪽 세로선 · 759는 왼쪽 열 숨김 · 드로어 버튼 슬롯 FilterToggle은 그 너비에서만"
      >
        <Wide label="왼쪽 필터 영역">
          {[759, 760].map((w) => (
            <div key={w} style={{ width: w }}>
              <Split layout="filter" data-testid={`filter-${w}`}>
                <Card n={1} />
                <div style={{ minHeight: 160 }}>
                  <FilterToggle data-testid={`ft-${w}`}>
                    <Button variant="outline">필터</Button>
                  </FilterToggle>
                  <Card n={2} />
                </div>
              </Split>
            </div>
          ))}
        </Wide>
      </Section>
      <Section
        id="in-container"
        title="Container 안의 Split — 화면이 아니라 영역 너비(700)로 한 열"
      >
        <div style={{ width: "min(700px, 100%)" }}>
          <Container size="full">
            <Split data-testid="in-700">
              <Card n={1} />
              <Card n={2} />
            </Split>
          </Container>
        </div>
      </Section>
    </>
  )
}
