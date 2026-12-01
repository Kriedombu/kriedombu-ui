import { StatTiles, type StatTile } from "kriedombu-ui"

import { Section } from "./_section"

const SEVEN: StatTile[] = [
  {
    id: "wait",
    label: "승인 대기",
    value: 12,
    tone: "warning",
    href: "/parts/stat-tiles?s=wait",
  },
  {
    id: "ready",
    label: "출고 준비",
    value: 7,
    hint: "오늘 2건",
    tone: "info",
    href: "/parts/stat-tiles?s=ready",
  },
  {
    id: "ship",
    label: "배송 중",
    value: 9,
    tone: "info",
    href: "/parts/stat-tiles?s=ship",
  },
  {
    id: "done",
    label: "배송 완료",
    value: 5,
    tone: "success",
    href: "/parts/stat-tiles?s=done",
  },
  {
    id: "hold",
    label: "보류",
    value: 3,
    tone: "neutral",
    href: "/parts/stat-tiles?s=hold",
  },
  {
    id: "cancel",
    label: "취소",
    value: 2,
    tone: "danger",
    href: "/parts/stat-tiles?s=cancel",
  },
  { id: "back", label: "반품", value: 2, href: "/parts/stat-tiles?s=back" },
]

export default function StatTilesDemo() {
  return (
    <>
      <Section id="link" title="링크 칸 넷 — 전체 40">
        <StatTiles
          data-testid="four"
          label="상태별 건수"
          total={40}
          tiles={SEVEN.slice(0, 4)}
        />
      </Section>
      <Section id="seven" title="일곱 칸 — 부모 1200 · 900 · 560 · 559">
        {[1200, 900, 560, 559].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <StatTiles
              data-testid={`seven-${w}`}
              label={`일곱 칸 ${w}`}
              tiles={SEVEN}
            />
          </div>
        ))}
      </Section>
      <Section id="edge" title="0 · 넘음 · 값 없음 · 긴 값 · 섞임">
        <StatTiles
          data-testid="zero"
          label="전체 0"
          total={0}
          tiles={[
            {
              id: "a",
              label: "승인 대기",
              value: 0,
              href: "/parts/stat-tiles?z=a",
            },
            {
              id: "b",
              label: "출고 준비",
              value: 0,
              href: "/parts/stat-tiles?z=b",
            },
          ]}
        />
        <StatTiles
          data-testid="over"
          label="넘음"
          total={10}
          tiles={[
            {
              id: "a",
              label: "처리 건수",
              value: 15,
              href: "/parts/stat-tiles?o=a",
            },
            {
              id: "b",
              label: "값 없음",
              value: null,
              href: "/parts/stat-tiles?o=b",
            },
          ]}
        />
        <StatTiles
          data-testid="mixed"
          label="섞임"
          tiles={[
            {
              id: "a",
              label: "이번 달 매출",
              value: 123456789012,
              unit: "원",
              href: "/parts/stat-tiles?m=a",
            },
            { id: "b", label: "읽는 칸", value: 48, hint: "링크 없음" },
          ]}
        />
        <div data-testid="empty">
          <StatTiles label="0개" tiles={[]} />
        </div>
      </Section>
      <Section id="read" title="읽기 전용 — 링크 없음">
        <StatTiles
          data-testid="read"
          label="오늘 요약"
          tiles={[
            {
              id: "a",
              label: "오늘 주문",
              value: 24,
              hint: "어제보다 3건 많음",
            },
            {
              id: "b",
              label: "승인 대기",
              value: 5,
              hint: "가장 오래된 것 2일",
            },
            { id: "c", label: "이번 달 매출", value: 48200000, unit: "원" },
          ]}
        />
      </Section>
    </>
  )
}
