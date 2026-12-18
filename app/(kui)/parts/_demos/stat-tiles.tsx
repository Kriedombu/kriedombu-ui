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

// 웹 내 것 화면 — 숫자 셋 + 등급 넷째 타일(G8-5 · 옮기기 전 프리셋 형태)
const TIER: StatTile[] = [
  {
    id: "active",
    label: "진행 중",
    value: 2,
    unit: "개",
    hint: "1개 더 신청할 수 있습니다",
  },
  { id: "soon", label: "종료 임박", value: 1, unit: "개", hint: "내일 종료" },
  { id: "past", label: "지난 신청", value: 7, unit: "개" },
  {
    id: "tier",
    label: "등급",
    value: "플러스",
    hint: "기한 없음 · 제한 단위까지 신청할 수 있습니다",
  },
]

const READ4: StatTile[] = [
  { id: "orders", label: "오늘 주문", value: 24 },
  { id: "wait", label: "승인 대기", value: 5 },
  { id: "ship", label: "배송 중", value: 12 },
  { id: "done", label: "완료", value: 380 },
]

export default function StatTilesDemo() {
  return (
    <>
      <Section id="link" title="링크 타일 넷 — 전체 40">
        <StatTiles
          data-testid="four"
          label="상태별 건수"
          total={40}
          tiles={SEVEN.slice(0, 4)}
        />
      </Section>
      <Section id="seven" title="일곱 타일 — 부모 1200 · 900 · 560 · 559">
        {[1200, 900, 560, 559].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <StatTiles
              data-testid={`seven-${w}`}
              label={`일곱 타일 ${w}`}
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
            { id: "b", label: "읽는 타일", value: 48, hint: "링크 없음" },
          ]}
        />
        <div data-testid="empty">
          <StatTiles label="0개" tiles={[]} />
        </div>
      </Section>
      <Section
        id="read-cols"
        title="읽는 꼴 넷 — 부모 980 · 600 · 400(열 4 · 2 · 1)"
      >
        {[980, 600, 400].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <StatTiles
              data-testid={`read4-${w}`}
              label={`읽는 꼴 넷 ${w}`}
              tiles={READ4}
            />
          </div>
        ))}
      </Section>
      <Section
        id="loading"
        title="불러오는 중 — 이름 있는 칸 · 링크 꼴 · 타일 아직 없음"
      >
        <div style={{ width: "min(980px, 100%)" }}>
          <StatTiles
            data-testid="load-read"
            label="읽는 꼴 불러오는 중"
            tiles={READ4}
            isLoading
          />
        </div>
        <StatTiles
          data-testid="load-link"
          label="링크 꼴 불러오는 중"
          tiles={[
            {
              id: "a",
              label: "결제 대기",
              value: null,
              href: "/parts/stat-tiles?t=a",
            },
            {
              id: "b",
              label: "배송 중",
              value: null,
              href: "/parts/stat-tiles?t=b",
            },
          ]}
          isLoading
        />
        <div style={{ width: "min(980px, 100%)" }}>
          <StatTiles
            data-testid="load-blank"
            label="타일 아직 없음"
            tiles={[]}
            isLoading
          />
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
      <Section
        id="text"
        title="글 값 — 등급 · 상태 · 긴 글 · 빈 글 · 좁은 너비"
      >
        <StatTiles data-testid="text-read" label="내 현황 요약" tiles={TIER} />
        <StatTiles
          data-testid="text-link"
          label="상태 요약"
          total={10}
          tiles={[
            {
              id: "wait",
              label: "승인 대기",
              value: 4,
              tone: "warning",
              href: "/parts/stat-tiles?t=wait",
            },
            {
              id: "state",
              label: "연동 상태",
              value: "정상",
              tone: "success",
              hint: "5분 전 확인",
              href: "/parts/stat-tiles?t=state",
            },
            { id: "blank", label: "등급", value: "" },
          ]}
        />
        {[320, 240].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <StatTiles
              data-testid={`text-long-${w}`}
              label={`긴 글 값 ${w}`}
              tiles={[
                {
                  id: "tier",
                  label: "등급",
                  value: "플러스 등급 · 기한 없음 · 제한 단위까지 신청 가능",
                  tone: "success",
                  href: "/parts/stat-tiles?t=long",
                },
                {
                  id: "word",
                  label: "긴 낱말",
                  value: "프리미엄플러스멤버십최상위등급",
                },
              ]}
            />
          </div>
        ))}
      </Section>
    </>
  )
}
