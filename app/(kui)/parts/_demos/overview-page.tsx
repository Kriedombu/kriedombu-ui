import { Alert, OverviewPage, Panel, Skeleton, StatTiles } from "kriedombu-ui"

import { Section } from "./_section"
import { InfoPanel } from "./_page-fill"

export default function OverviewPageDemo() {
  return (
    <>
      <Section
        id="basic"
        title="머리 · 알림 · 판 여럿(폭 page)"
        note="판 여럿을 위에서 아래로(대시보드 · 설정 · 보고서 — Fiori Overview Page). 알림 자리는 머리 아래 전체 폭"
      >
        <OverviewPage
          data-testid="op-basic"
          header={{ title: "대시보드", description: "오늘 할 일과 매출" }}
          notice={
            <Alert
              tone="danger"
              title="매출 집계를 불러오지 못했습니다"
              description="잠시 뒤 다시 시도합니다."
            />
          }
        >
          <StatTiles
            label="오늘 할 일"
            tiles={[
              { id: "wait", label: "승인 대기", value: 3 },
              { id: "ready", label: "출고 준비", value: 5 },
            ]}
          />
          <InfoPanel title="최근 주문" testid="op-panel" />
          <Panel title="공지" headingLevel={2}>
            <p>설 연휴 배송 안내</p>
          </Panel>
        </OverviewPage>
      </Section>
      <Section
        id="loading"
        title="불러오는 중 · 머리 없음 — 틀이 제목 자리 뼈대(40%)를 본문 위에"
      >
        <OverviewPage
          data-testid="op-loading"
          loading={{ label: "대시보드를 불러오는 중", "data-testid": "op-sk" }}
        >
          <Skeleton shape="box" />
        </OverviewPage>
      </Section>
      <Section id="full" title="폭 full(어드민 본문)">
        <OverviewPage
          data-testid="op-full"
          width="full"
          header={{ title: "설정" }}
        >
          <InfoPanel title="담당자" />
        </OverviewPage>
      </Section>
    </>
  )
}
