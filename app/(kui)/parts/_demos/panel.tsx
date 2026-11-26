"use client"

import { useRef } from "react"
import { Button, Panel } from "kriedombu-ui"

import { COLS } from "./_cols"
import { EN60, KO60, Section } from "./_section"

/** 44 DetailList · 39 DataTable이 오기 전의 같은 표지 조각 */
function Details({ name }: { name: string }) {
  return (
    <dl
      data-slot="detail-list"
      data-testid="detail"
      style={{ display: "grid", gap: "8px 12px", margin: 0 }}
    >
      <dt style={{ color: "var(--muted)" }}>{name}</dt>
      <dd style={{ margin: 0, minWidth: 0 }}>김민지</dd>
      <dt style={{ color: "var(--muted)" }}>주소</dt>
      <dd style={{ margin: 0, minWidth: 0 }}>경기도 성남시 분당구</dd>
    </dl>
  )
}

export default function PanelDemo() {
  const title = useRef<HTMLHeadingElement>(null)
  return (
    <>
      <Section id="basic" title="제목 · 설명 · 동작">
        <div style={COLS}>
          <Panel
            data-testid="basic"
            title="주문 정보"
            description="주문번호 2026-1125-0012"
            actions={
              <Button size="sm" variant="outline" data-testid="act">
                인쇄
              </Button>
            }
          >
            <Details name="받는 분" />
          </Panel>
          <Panel data-testid="label-only" aria-label="품목 24개">
            <p style={{ margin: 0 }}>제목 없이 이름만 준 판</p>
          </Panel>
          <Panel data-testid="no-name">
            <p style={{ margin: 0 }}>이름 없는 판</p>
          </Panel>
          <Panel data-testid="as-div" as="div" title="div로 그린 판">
            <p style={{ margin: 0 }}>역할 없음</p>
          </Panel>
          <Panel data-testid="h2" title="제목 단계 2" headingLevel={2}>
            <p style={{ margin: 0 }}>h2</p>
          </Panel>
        </div>
      </Section>
      <Section id="focus" title="앱이 제목에 초점을 보냄">
        <Panel data-testid="focus-panel" title="배송지" titleRef={title}>
          <Button
            variant="outline"
            data-testid="to-title"
            onPress={() => title.current?.focus()}
          >
            제목으로
          </Button>
        </Panel>
      </Section>
      <Section id="inside" title="판 안의 정보(44) · 표(39)">
        <div style={COLS}>
          <Panel title="배송지" data-testid="kv-panel">
            <Details name="받는 분의 회사 이름과 부서 이름과 직함" />
          </Panel>
          <Panel title="품목" data-testid="table-panel">
            <table
              data-slot="data-table"
              data-testid="table"
              border={1}
              style={{ width: "100%" }}
            >
              <tbody>
                <tr>
                  <td>상자</td>
                  <td>12</td>
                </tr>
              </tbody>
            </table>
          </Panel>
        </div>
      </Section>
      <Section
        id="narrow"
        title="판 안쪽 480 이하에서 단추는 꽉 · 481은 글 길이"
      >
        {[480, 481].map((w) => (
          <div
            key={w}
            style={{
              width: `min(calc(${w}px + 2 * var(--kui-card-p) + 2px), 100%)`,
            }}
          >
            <Panel
              title={`안쪽 ${w}`}
              data-testid={`p-${w}`}
              actions={
                <Button size="sm" variant="outline">
                  수정
                </Button>
              }
            >
              <Button fullWidth="narrow" data-testid={`btn-${w}`}>
                주문하기
              </Button>
            </Panel>
          </div>
        ))}
      </Section>
      <Section id="long" title="긴 제목 + 동작(부모 360 · 320)">
        {[360, 320].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <Panel
              title={KO60}
              description={EN60}
              data-testid={`long-${w}`}
              actions={
                <>
                  <Button size="sm" variant="outline">
                    수정
                  </Button>
                  <Button size="sm" variant="outline">
                    삭제
                  </Button>
                </>
              }
            >
              <p style={{ margin: 0, overflowWrap: "anywhere" }}>{EN60}</p>
            </Panel>
          </div>
        ))}
      </Section>
    </>
  )
}
