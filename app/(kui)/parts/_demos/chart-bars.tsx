"use client"

import { useState } from "react"
import {
  Bars,
  ChartFrame,
  EmptyState,
  Legend,
  dateRangeText,
  dateText,
  type BarDatum,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const num = (v: number) => v.toLocaleString("ko-KR")
const won = (v: number) => `${num(v)}원`
const wonAxis = (v: number) =>
  v >= 10000 ? `${num(Math.round(v / 10000))}만` : num(v)

/** 기준 날 — 그림이 날마다 바뀌지 않게 고정(컴포넌트는 시계를 보지 않는다 · 앱이 서버 시각 하나로 준다) */
const TODAY = "2026-12-07"
/** 날짜 축 글 · 툴팁 기간 · 글 요약은 패키지 짧은 형식(「10.12」 · 「11.16 - 11.22」 · 다른 해만 연도) */
const SHORT = { style: "short", today: TODAY } as const
/** 2026-08-31(월)부터 i주 뒤 날짜 값(ISO) */
const weekDay = (i: number, plus = 0) =>
  new Date(Date.UTC(2026, 7, 31 + i * 7 + plus)).toISOString().slice(0, 10)

const WEEKS: BarDatum[] = [
  820, 1200, 640, 1500, 990, 1320, 760, 1100, 1450, 880, 1260, 1380,
].map((v, i) => ({
  label: dateText(weekDay(i), SHORT),
  range: dateRangeText(weekDay(i), weekDay(i, 6), SHORT),
  value: v * 1000,
}))
const TOP = WEEKS.reduce((a, b) => (b.value > a.value ? b : a))
const WEEKS_SUMMARY = `가장 많은 주는 ${TOP.range}로 ${won(TOP.value)}입니다. 12주 합계는 ${won(WEEKS.reduce((n, w) => n + w.value, 0))}입니다.`
const KIND: (BarDatum & { share: number })[] = [
  { label: "승인 대기", value: 5, tone: "warning", share: 6 },
  { label: "출고 준비", value: 12, share: 14 },
  { label: "배송 중", value: 24, share: 27 },
  { label: "배송 완료", value: 41, tone: "success", share: 46 },
  { label: "취소", value: 7, tone: "danger", share: 8 },
]

export default function BarsDemo() {
  const [act, setAct] = useState<number | null>(null)
  const [own, setOwn] = useState<number | null>(null)
  return (
    <>
      <Section id="weeks" title="지난 12주 매출">
        <div data-testid="weeks" style={{ maxWidth: 720 }}>
          <ChartFrame title="주간 매출(12주)" summary={WEEKS_SUMMARY}>
            <Bars
              data={WEEKS}
              name="결제 합계"
              format={won}
              axis={wonAxis}
              onActiveChange={setOwn}
            />
          </ChartFrame>
          <TestOut data-testid="weeks-active">{String(own)}</TestOut>
        </div>
      </Section>
      <Section id="status" title="상태별 건수 — 뜻 있는 막대 · 범례 잇기">
        <div data-testid="status" style={{ maxWidth: 560 }}>
          <ChartFrame
            title="상태별 주문 수"
            summary="배송 완료가 41건으로 가장 많습니다. 모두 89건입니다."
          >
            <Bars
              data={KIND}
              name="주문"
              format={(v) => `${num(v)}건`}
              axis={num}
              isInteger
              activeIndex={act}
              onActiveChange={setAct}
            />
            <Legend
              label="상태별 주문 수"
              rows={KIND.map((k) => ({
                label: k.label,
                value: k.value,
                share: k.share,
                tone: k.tone,
              }))}
              activeIndex={act}
              onActiveChange={setAct}
            />
          </ChartFrame>
        </div>
      </Section>
      <Section id="edge" title="모두 0 · 한 칸 · 정수 눈금 · 큰 값">
        <div
          style={{
            display: "grid",
            gap: 24,
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(320px, 100%), 1fr))",
          }}
        >
          <div data-testid="zero">
            <ChartFrame title="반품 건수" summary="이번 주 반품은 없습니다.">
              <Bars
                data={["월", "화", "수", "목", "금"].map((label) => ({
                  label,
                  value: 0,
                }))}
                name="반품"
              />
            </ChartFrame>
          </div>
          <div data-testid="one">
            <ChartFrame title="오늘 주문" summary="오늘 주문은 32건입니다.">
              <Bars
                data={[{ label: "오늘", value: 32 }]}
                name="주문"
                isInteger
              />
            </ChartFrame>
          </div>
          <div data-testid="int">
            <ChartFrame
              title="문의 수"
              summary="수요일이 3건으로 가장 많습니다."
            >
              <Bars
                data={[
                  { label: "월", value: 1 },
                  { label: "화", value: 2 },
                  { label: "수", value: 3 },
                ]}
                name="문의"
                isInteger
              />
            </ChartFrame>
          </div>
          <div data-testid="big">
            <ChartFrame title="월 매출" summary="11월이 가장 많습니다.">
              <Bars
                data={[
                  { label: "9월", value: 980000000000 },
                  { label: "10월", value: 1200000000000 },
                  { label: "11월", value: 1500000000 },
                ]}
                name="매출"
                format={won}
                axis={wonAxis}
              />
            </ChartFrame>
          </div>
        </div>
      </Section>
      <Section id="hundred" title="100칸 — 라벨 솎음">
        <div data-testid="hundred">
          <ChartFrame
            title="일별 주문(100일)"
            summary="최근 100일 주문 수입니다."
          >
            <Bars
              data={Array.from({ length: 100 }, (_, i) => ({
                label: `${(i % 30) + 1}일`,
                value: 20 + ((i * 37) % 60),
              }))}
              name="주문"
              isInteger
            />
          </ChartFrame>
        </div>
      </Section>
      <Section
        id="empty"
        title="데이터 없음 — 제목 · 요약은 남고 차트 영역에 빈 화면"
      >
        <div data-testid="empty" style={{ maxWidth: 560 }}>
          <ChartFrame
            title="주간 매출"
            summary="선택한 기간에 결제가 없습니다."
            empty={
              <EmptyState
                variant="line"
                title="선택한 기간에 데이터가 없습니다."
              />
            }
          >
            <Bars data={[]} name="결제 합계" />
          </ChartFrame>
        </div>
      </Section>
      <Section id="long" title="긴 글 · 좁은 너비">
        <div data-testid="narrow" style={{ maxWidth: 288 }}>
          <ChartFrame title={KO60} summary={KO60}>
            <Bars
              data={KIND}
              name={KO60}
              format={(v) => `${num(v)}건`}
              isInteger
            />
            <Legend
              label="긴 범례"
              rows={[{ label: KO60, value: 123456789012, share: 100 }]}
            />
          </ChartFrame>
        </div>
      </Section>
      <Section id="height" title="높이 300 — 대시보드 한 칸(height · 기본 224)">
        <div data-testid="bars-h300" style={{ maxWidth: 720 }}>
          <ChartFrame
            title="높이 300"
            summary="그림 영역 높이를 300으로 줍니다."
          >
            <Bars
              data={WEEKS}
              name="결제 합계"
              format={won}
              axis={wonAxis}
              height={300}
            />
          </ChartFrame>
        </div>
      </Section>
    </>
  )
}
