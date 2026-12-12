import {
  ActivityPanel,
  AsidePanel,
  Button,
  Panel,
  Split,
  SummaryPanel,
  TotalsList,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

/** 45 TotalsList — 금액 줄과 합계 */
function Totals({ total = "123,000원" }: { total?: string }) {
  return (
    <TotalsList
      items={[
        { label: "상품 금액", value: "120,000원" },
        { label: "배송비", value: "3,000원" },
      ]}
      total={{ label: "합계", value: <span data-testid="total">{total}</span> }}
    />
  )
}

const ACTS = [
  {
    who: "김민지",
    what: "상태를 「출고 준비」로 변경했습니다",
    when: "2026.11.25 14:02",
  },
  { who: "이도윤", what: "메모를 남겼습니다", when: "2026.11.25 09:40" },
  { who: " ", what: "자동 처리", when: "2026.11.24 18:00" },
]
/** 스크린샷 비교 짝(데모 사이드 영역r 활동 카드)과 같은 기록 셋 — 시각 글 꼴은 앱의 것(명세 40의 54) */
const SAMPLE_ACTS = [
  {
    who: "김민지",
    what: "상태를 「출고 준비」로 변경했습니다.",
    when: "2026-11-25 09:30",
  },
  { who: "이도현", what: "입금을 확인했습니다.", when: "2026-11-24 17:45" },
  {
    who: "김민지",
    what: "담당자 메모를 수정했습니다.",
    when: "2026-11-24 14:02",
  },
]
const MANY = Array.from({ length: 50 }, (_, i) => ({
  who: i % 2 ? KO60 : EN60,
  what: `${i + 1}번째 기록`,
  when: "2026.11.20 10:00",
}))

export default function SummaryPanelDemo() {
  return (
    <>
      <Section
        id="two"
        title="두 열(부모 800 이상) — 사이드 영역의 요약 판"
        note="내릴 때 따라오는 것은 판이 아니라 템플릿 사이드 영역 자리째 — DetailPage · FormPage asideSticky(결정 161 G7-8 · /parts/detail-page 「사이드 영역 따라옴」)"
      >
        <Split data-testid="split">
          <div data-testid="main-col" style={{ display: "grid", gap: 12 }}>
            {Array.from({ length: 30 }, (_, i) => (
              <Panel key={i} title={`품목 ${i + 1}`}>
                <p style={{ margin: 0 }}>골판지 상자 10묶음</p>
              </Panel>
            ))}
          </div>
          <SummaryPanel
            data-testid="sum"
            title="결제 금액"
            meta="주문번호 2026-1125-0012"
            footer={
              <>
                <Button data-testid="order">주문하기</Button>
                <Button variant="outline">견적 요청</Button>
              </>
            }
          >
            <Totals />
          </SummaryPanel>
        </Split>
      </Section>
      <Section id="one" title="한 열(부모 600) — 본문 아래 · 버튼은 글 길이">
        <div style={{ width: "min(600px, 100%)" }}>
          <Split>
            <div data-testid="one-main" style={{ height: 200 }} />
            <SummaryPanel
              data-testid="one"
              title="결제 금액"
              footer={<Button data-testid="one-btn">주문하기</Button>}
            >
              <Totals />
            </SummaryPanel>
          </Split>
        </div>
      </Section>
      <Section id="phone" title="폰(부모 360) — 버튼 꽉 · 긴 값">
        <div style={{ width: "min(360px, 100%)" }}>
          <SummaryPanel
            data-testid="phone"
            title={KO60}
            footer={<Button data-testid="phone-btn">주문하기</Button>}
          >
            <Totals total="123,456,789,012원" />
          </SummaryPanel>
        </div>
      </Section>
      <Section id="aside" title="어드민 상세의 사이드 패널 — 요약 + 활동">
        <Split>
          <Panel title="주문 상세">
            <p style={{ margin: 0 }}>본문</p>
          </Panel>
          <AsidePanel aria-label="주문 요약과 활동" data-testid="aside">
            <SummaryPanel
              data-testid="inner-sum"
              title="주문 요약"
              meta="2026-1125-0012"
            >
              <Totals />
            </SummaryPanel>
            <ActivityPanel data-testid="activity" items={ACTS} />
            <ActivityPanel data-testid="activity-empty" items={[]} />
          </AsidePanel>
        </Split>
      </Section>
      <Section id="aside-sample" title="시안 사이드 영역r과 같은 활동 기록 셋">
        <Split>
          <Panel title="주문 상세(데모와 같은 칸)">
            <p style={{ margin: 0 }}>본문</p>
          </Panel>
          <AsidePanel aria-label="데모와 같은 활동">
            <ActivityPanel data-testid="activity-s" items={SAMPLE_ACTS} />
          </AsidePanel>
        </Split>
      </Section>
      <Section id="many" title="활동 50건 · 긴 이름(부모 320)">
        <div style={{ width: "min(320px, 100%)" }}>
          <ActivityPanel data-testid="activity-many" items={MANY} />
        </div>
      </Section>
    </>
  )
}
