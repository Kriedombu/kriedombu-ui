"use client"
import {
  AreaChart,
  ChartFrame,
  Columns,
  DonutChart,
  OverviewPage,
  Panel,
  dateText,
  type AreaDatum,
  type DonutDatum,
} from "kriedombu-ui"

export const frame = "scene"

const num = (v: number) => v.toLocaleString("ko-KR")
// 기준 날을 고정한다 — 그림이 날마다 바뀌지 않게
const TODAY = "2026-12-14"
const DAYS: AreaDatum[] = Array.from({ length: 30 }, (_, i) => {
  const day = `2026-11-${String(i + 1).padStart(2, "0")}`
  return {
    label: dateText(day, { style: "short", today: TODAY }),
    range: dateText(day),
    value: 120 + ((i * 37) % 60) + (i % 7 === 5 ? 50 : 0),
  }
})
const SOURCES: DonutDatum[] = [
  { id: "search", label: "검색", value: 48 },
  { id: "direct", label: "직접 방문", value: 27 },
  { id: "share", label: "공유 링크", value: 15 },
  { id: "etc", label: "기타", value: 10 },
]

export default function Preview() {
  return (
    <OverviewPage header={{ title: "방문 현황" }}>
      <Columns>
        <Panel>
          <ChartFrame
            title="일별 방문자(30일)"
            headingLevel={2}
            summary="주말 다음 날마다 방문자가 늘어납니다."
          >
            <AreaChart
              data={DAYS}
              name="방문자"
              format={(v) => `${num(v)}명`}
              isInteger
            />
          </ChartFrame>
        </Panel>
        <Panel>
          <ChartFrame
            title="유입 경로"
            headingLevel={2}
            summary="검색이 48%로 가장 많습니다."
          >
            <DonutChart
              data={SOURCES}
              legendLabel="유입 경로 몫"
              totalLabel="전체"
              format={num}
            />
          </ChartFrame>
        </Panel>
      </Columns>
    </OverviewPage>
  )
}
