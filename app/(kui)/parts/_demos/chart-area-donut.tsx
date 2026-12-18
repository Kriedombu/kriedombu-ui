"use client"

import { useState } from "react"
import {
  AreaChart,
  ChartFrame,
  DonutChart,
  EmptyState,
  dateText,
  type AreaDatum,
  type DonutDatum,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const num = (v: number) => v.toLocaleString("ko-KR")
/** 기준 날 — 그림이 날마다 바뀌지 않게 고정(컴포넌트는 시계를 보지 않는다) */
const TODAY = "2026-12-07"
/** 날짜 축 글은 패키지 짧은 형식 「11.01」 · 툴팁은 숫자 형식 「2026.11.01」 */
const DAYS: AreaDatum[] = Array.from({ length: 30 }, (_, i) => {
  const day = `2026-11-${String(i + 1).padStart(2, "0")}`
  return {
    label: dateText(day, { style: "short", today: TODAY }),
    range: dateText(day),
    value: 20 + ((i * 37) % 45) + (i % 7 === 0 ? 30 : 0),
  }
})
/** 비교 시리즈 — 지난달(10월 31일 — 31번째 점은 짝이 없어 그리지 않음) */
const PREV: AreaDatum[] = Array.from({ length: 31 }, (_, i) => {
  const day = `2026-10-${String(i + 1).padStart(2, "0")}`
  return {
    label: dateText(day, { style: "short", today: TODAY }),
    range: dateText(day),
    // 5일은 이번 달 최댓값(84)보다 높다 — 눈금이 두 시리즈를 덮는지
    value: 15 + ((i * 29) % 40) + (i === 4 ? 60 : 0),
  }
})
const STATUS: DonutDatum[] = [
  { id: "wait", label: "승인 대기", value: 5 },
  { id: "ready", label: "출고 준비", value: 3 },
  { id: "done", label: "완료", value: 2 },
]
const BOX = { maxWidth: 560 }

export default function AreaDonutDemo() {
  const [area, setArea] = useState<number | null>(null)
  const [donut, setDonut] = useState<number | null>(null)
  const [cmp, setCmp] = useState<number | null>(null)
  return (
    <>
      <Section id="area" title="영역 — 일별 주문 30일">
        <div data-testid="area" style={{ maxWidth: 720 }}>
          <ChartFrame
            title="일별 주문(30일)"
            summary="11월 22일이 가장 많습니다. 30일 합계는 1,527건입니다."
          >
            <AreaChart
              data={DAYS}
              name="주문"
              format={(v) => `${num(v)}건`}
              isInteger
              onActiveChange={setArea}
            />
          </ChartFrame>
          <TestOut data-testid="area-active">{String(area)}</TestOut>
        </div>
      </Section>
      <Section id="area-edge" title="영역 — 점 하나 · 모두 0 · 데이터 없음">
        <div className="demo-col" style={BOX}>
          <div data-testid="area1">
            <ChartFrame title="오늘 주문" summary="오늘 32건입니다.">
              <AreaChart data={[{ label: "오늘", value: 32 }]} name="주문" />
            </ChartFrame>
          </div>
          <div data-testid="area0">
            <ChartFrame title="반품" summary="반품이 없습니다.">
              <AreaChart
                data={["월", "화", "수", "목"].map((label) => ({
                  label,
                  value: 0,
                }))}
                name="반품"
              />
            </ChartFrame>
          </div>
          <div data-testid="area-empty">
            <ChartFrame
              title="주문 추이"
              summary="기간에 주문이 없습니다."
              empty={<EmptyState variant="line" title="데이터가 없습니다." />}
            >
              <AreaChart data={[]} name="주문" />
            </ChartFrame>
          </div>
        </div>
      </Section>
      <Section
        id="donut"
        title="도넛 — 승인 대기 5 · 출고 준비 3 · 완료 2(tone 없음)"
      >
        <div data-testid="donut" style={BOX}>
          <ChartFrame
            title="상태별 주문"
            summary="승인 대기가 절반입니다. 모두 10건입니다."
          >
            <DonutChart
              data={STATUS}
              legendLabel="상태별 주문 수"
              format={num}
              onActiveChange={setDonut}
            />
          </ChartFrame>
          <TestOut data-testid="donut-active">{String(donut)}</TestOut>
        </div>
      </Section>
      <Section
        id="donut-edge"
        title="도넛 — 시맨틱 색 · 하나가 100% · 0인 조각 · 모두 0 · 데이터 없음"
      >
        <div
          style={{
            display: "grid",
            gap: 24,
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(280px, 100%), 1fr))",
          }}
        >
          <div data-testid="donut-tone">
            <ChartFrame title="결제 방법" summary="월말 청구가 70%입니다.">
              <DonutChart
                data={[
                  { id: "bill", label: "월말 청구", value: 70 },
                  { id: "card", label: "카드", value: 25, tone: "success" },
                  { id: "fail", label: "실패", value: 5, tone: "danger" },
                ]}
                legendLabel="결제 방법"
              />
            </ChartFrame>
          </div>
          <div data-testid="donut100">
            <ChartFrame title="배송 방법" summary="모두 택배입니다.">
              <DonutChart
                data={[{ id: "parcel", label: "택배", value: 12 }]}
                legendLabel="배송 방법"
              />
            </ChartFrame>
          </div>
          <div data-testid="donut-zero-slice">
            <ChartFrame title="반품 사유" summary="파손이 가장 많습니다.">
              <DonutChart
                data={[
                  { id: "broken", label: "파손", value: 4 },
                  { id: "wrong", label: "오배송", value: 0 },
                  { id: "mind", label: "단순 변심", value: 1 },
                ]}
                legendLabel="반품 사유"
              />
            </ChartFrame>
          </div>
          <div data-testid="donut0">
            <ChartFrame title="취소 사유" summary="취소가 없습니다.">
              <DonutChart
                data={[
                  { id: "a", label: "재고 없음", value: 0 },
                  { id: "b", label: "고객 요청", value: 0 },
                ]}
                legendLabel="취소 사유"
              />
            </ChartFrame>
          </div>
          <div data-testid="donut-empty">
            <ChartFrame
              title="결제 방법"
              summary="결제가 없습니다."
              empty={<EmptyState variant="line" title="데이터가 없습니다." />}
            >
              <DonutChart data={[]} legendLabel="결제 방법" />
            </ChartFrame>
          </div>
        </div>
      </Section>
      <Section id="long" title="긴 범례 · 큰 값 · 좁은 너비">
        <div data-testid="donut-long" style={{ maxWidth: 288 }}>
          <ChartFrame title={KO60} summary={KO60}>
            <DonutChart
              data={[
                { id: "a", label: KO60, value: 123456789012 },
                { id: "b", label: "기타", value: 98765432109 },
              ]}
              legendLabel="긴 범례"
              format={num}
            />
          </ChartFrame>
        </div>
      </Section>
      <Section
        id="compare"
        title="비교 시리즈 — 지난달(compare · 칠 없는 점선)"
      >
        <div data-testid="area-cmp" style={{ maxWidth: 720 }}>
          <ChartFrame
            title="일별 주문 — 이번 달과 지난달"
            summary="이번 달 합계는 1,527건으로 지난달보다 많습니다."
          >
            <AreaChart
              data={DAYS}
              name="이번 달"
              compare={{ name: "지난달", data: PREV }}
              format={(v) => `${num(v)}건`}
              isInteger
              onActiveChange={setCmp}
            />
          </ChartFrame>
          <TestOut data-testid="area-cmp-active">{String(cmp)}</TestOut>
        </div>
      </Section>
      <Section id="height" title="높이 300 — 대시보드 한 칸(height · 기본 224)">
        <div data-testid="area-h300" style={{ maxWidth: 720 }}>
          <ChartFrame
            title="높이 300"
            summary="그림 영역 높이를 300으로 줍니다."
          >
            <AreaChart
              data={DAYS}
              name="주문"
              format={(v) => `${num(v)}건`}
              isInteger
              height={300}
            />
          </ChartFrame>
        </div>
      </Section>
    </>
  )
}
