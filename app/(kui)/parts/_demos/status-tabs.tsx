"use client"

import { useSearchParams } from "next/navigation"
import { Divider, Row, StatusTabs } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const ITEMS = [
  { key: "", label: "전체", count: 1312 },
  { key: "wait", label: "승인 대기", count: 5 },
  { key: "ready", label: "출고 준비", count: 0 },
  { key: "ship", label: "배송 중", count: 12 },
  { key: "done", label: "배송 완료", count: 840 },
  { key: "hold", label: "보류" },
  { key: "cancel", label: "취소", count: 3 },
]

function Live() {
  const sp = useSearchParams()
  const now = sp.get("state") ?? ""
  // 앱이 바꿀 수 있다 — 뒤로 가기로 앞 조건에 가는 패턴
  const push = sp.get("history") === "push"
  return (
    <>
      <StatusTabs
        data-testid="live"
        label="주문 상태"
        replace={push ? false : undefined}
        items={ITEMS.map((i) => ({
          label: i.label,
          count: i.count,
          href: i.key
            ? `/parts/status-tabs?${push ? "history=push&" : ""}state=${i.key}`
            : `/parts/status-tabs${push ? "?history=push" : ""}`,
          isCurrent: i.key === now,
        }))}
      />
      <TestOut data-testid="now">{now || "전체"}</TestOut>
    </>
  )
}

export default function StatusTabsDemo() {
  return (
    <>
      <div style={{ height: 600 }} data-testid="spacer" />
      <Section id="live" title="주소를 바꾸는 링크 — 보던 위치에 머문다">
        <Live />
        <div style={{ height: 900 }} />
      </Section>
      <Section id="units" title="집계 단위 · 지금 것 없음 · 0개">
        <StatusTabs
          data-testid="units"
          label="집계 단위"
          items={[
            { label: "일", href: "#d", isCurrent: true },
            { label: "주", href: "#w" },
            { label: "월", href: "#m" },
          ]}
        />
        <StatusTabs
          data-testid="nocurrent"
          label="지금 것 없음"
          items={[
            { label: "하나", href: "#1" },
            { label: "둘", href: "#2" },
          ]}
        />
        <div data-testid="empty">
          <StatusTabs label="0개" items={[]} />
        </div>
      </Section>
      <Section
        id="groups"
        title="단위 그룹과 기간 그룹 — 사이에 세로 구분선(95)"
      >
        <Row data-testid="groups">
          <StatusTabs
            data-testid="g-unit"
            label="집계 단위"
            items={[
              { label: "일", href: "#gd", isCurrent: true },
              { label: "주", href: "#gw" },
              { label: "월", href: "#gm" },
            ]}
          />
          <Divider orientation="vertical" data-testid="g-divider" />
          <StatusTabs
            data-testid="g-period"
            label="기간"
            items={[
              { label: "최근 7일", href: "#p7", isCurrent: true },
              { label: "최근 30일", href: "#p30" },
            ]}
          />
        </Row>
      </Section>
      <Section
        id="one-line"
        title="한 줄 — wrap={false} · 높이 40 바에서 제 안 가로 스크롤"
        note="줄을 바꾸지 않습니다. 넘친 칩은 칩 줄 안에서 가로로 밀어 봅니다(Tab으로 옮기면 보이는 위치로 밀림)"
      >
        <div
          data-testid="bar"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            maxWidth: 280,
            height: 40,
            paddingInline: 12,
            border: "1px solid var(--border)",
          }}
        >
          <span style={{ flex: "none" }}>상태</span>
          <StatusTabs
            data-testid="oneline"
            label="한 줄 상태"
            wrap={false}
            items={ITEMS.map((i) => ({
              label: i.label,
              count: i.count,
              href: `#one-${i.key || "all"}`,
              isCurrent: i.key === "",
            }))}
          />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <StatusTabs
          data-testid="long"
          label="긴 글"
          items={[
            { label: KO60, href: "#k", isCurrent: true, count: 12 },
            { label: EN60, href: "#e" },
          ]}
        />
      </Section>
    </>
  )
}
