"use client"

import { useRef } from "react"
import {
  Alert,
  Button,
  DataTable,
  DetailList,
  Panel,
  type Column,
} from "kriedombu-ui"

import { COLS } from "./_cols"
import { EN60, KO60, Section } from "./_section"

/** 패널 안의 정보 — 44 DetailList */
function Details({ name }: { name: string }) {
  return (
    <DetailList
      data-testid="detail"
      items={[
        { label: name, value: "김민지" },
        { label: "주소", value: "경기도 성남시 분당구" },
      ]}
    />
  )
}

/** 패널 안의 표 — 39 DataTable */
type Item = { id: string; name: string; qty: string }
const ITEMS: Item[] = [{ id: "box", name: "상자", qty: "12" }]
const ITEM_COLS: Column<Item>[] = [
  { id: "name", label: "품목", isRowHeader: true, cell: (r) => r.name },
  { id: "qty", label: "수량", isNumeric: true, cell: (r) => r.qty },
]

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
          <Panel data-testid="label-only" as="section" aria-label="품목 24개">
            <p style={{ margin: 0 }}>제목 없이 이름만 준 패널</p>
          </Panel>
          <Panel data-testid="no-name">
            <p style={{ margin: 0 }}>이름 없는 패널</p>
          </Panel>
          <Panel data-testid="as-div" as="div" title="div로 그린 패널">
            <p style={{ margin: 0 }}>역할 없음</p>
          </Panel>
          <Panel data-testid="h2" title="제목 단계 2" headingLevel={2}>
            <p style={{ margin: 0 }}>h2</p>
          </Panel>
        </div>
      </Section>
      <Section id="focus" title="앱이 제목에 포커스를 보냄">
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
      <Section id="inside" title="패널 안의 정보(44) · 표(39)">
        <div style={COLS}>
          <Panel title="배송지" data-testid="kv-panel">
            <Details name="받는 분의 회사 이름과 부서 이름과 직함" />
          </Panel>
          <Panel title="품목" data-testid="table-panel">
            <DataTable
              data-testid="table"
              label="품목"
              columns={ITEM_COLS}
              rows={ITEMS}
            />
          </Panel>
        </div>
      </Section>
      <Section
        id="narrow"
        title="패널 안쪽 480 이하에서 버튼은 꽉 · 481은 글 길이"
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
      <Section
        id="nested"
        title="패널 안의 패널 · 얼럿 — 스스로 평평(테두리 · 그림자 뗌 · 바탕과 여백은 그대로). 겹친 컴포지션은 렌더 검사가 경고"
      >
        <Panel title="바깥 패널" data-testid="outer">
          <Panel title="안쪽 패널" headingLevel={4} data-testid="inner">
            <p style={{ margin: 0 }}>안쪽 패널의 글</p>
          </Panel>
          <Alert
            tone="warning"
            title="패널 안의 얼럿"
            description="테두리 없이 그려집니다"
            data-testid="inner-alert"
          />
        </Panel>
      </Section>
    </>
  )
}
