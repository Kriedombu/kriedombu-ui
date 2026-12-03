import { CardGrid, Columns, Container, ProductCard, Split } from "kriedombu-ui"

import { Section } from "./_section"

const WIDTHS = [1168, 1024, 1023, 928, 788, 640, 639, 500, 481, 480, 328, 288]
const CARD = {
  minHeight: 48,
  padding: 8,
  background: "var(--surface-secondary)",
  borderRadius: 4,
  minWidth: 0,
} as const
const Card = ({ n }: { n: number }) => <div style={CARD}>카드 {n}</div>

/** 넓은 칸을 담는 가로 넘김 자리 */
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
          <Wide label={`카드 격자 ${size}`}>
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
        title="카드 variant와 그리드 gap — flush 열 16 · 줄 max(--card-p, 16) · inset 그 0.75(W2 판정 4-3)"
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
        <CardGrid data-testid="few">
          <Card n={1} />
          <Card n={2} />
        </CardGrid>
      </Section>
      <Section
        id="columns"
        title="Columns — panel 640 · field 560 · section 760"
      >
        <Wide label="같은 폭 칸">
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
        <Wide label="문턱과 사이를 고른 칸">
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
        id="split"
        title="Split — aside 800 · 256 · half 760 · 1024 · 빈 사이드 열"
      >
        <Wide label="두 칸">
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
        title="Split filter — 왼쪽 필터 열 208 + 32 · 열 오른쪽 세로선 · 759는 왼쪽 열 숨김(W2 판정 3-3)"
      >
        <Wide label="왼쪽 필터 칸">
          {[759, 760].map((w) => (
            <div key={w} style={{ width: w }}>
              <Split layout="filter" data-testid={`filter-${w}`}>
                <Card n={1} />
                <div style={{ minHeight: 160 }}>
                  <Card n={2} />
                </div>
              </Split>
            </div>
          ))}
        </Wide>
      </Section>
      <Section
        id="in-container"
        title="Container 안의 Split — 화면이 아니라 칸 너비(700)으로 한 열"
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
