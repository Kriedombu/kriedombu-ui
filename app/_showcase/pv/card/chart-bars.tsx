"use client"
import {
  Bars,
  ChartFrame,
  Columns,
  Legend,
  OverviewPage,
  Panel,
  type BarDatum,
} from "kriedombu-ui"

export const frame = "scene"

const num = (v: number) => v.toLocaleString("ko-KR")
const MONTHS: BarDatum[] = [
  { label: "7월", value: 1240 },
  { label: "8월", value: 1580 },
  { label: "9월", value: 1310 },
  { label: "10월", value: 1720 },
  { label: "11월", value: 1960 },
  { label: "12월", value: 1640 },
]
const STATES: (BarDatum & { share: number })[] = [
  { label: "작성 중", value: 12, share: 26 },
  { label: "검토 중", value: 8, tone: "warning", share: 17 },
  { label: "승인", value: 24, tone: "success", share: 51 },
  { label: "반려", value: 3, tone: "danger", share: 6 },
]

export default function Preview() {
  return (
    <OverviewPage header={{ title: "운영 현황" }}>
      <Columns>
        <Panel>
          <ChartFrame
            title="월별 방문자"
            headingLevel={2}
            summary="11월이 1,960명으로 가장 많습니다."
          >
            <Bars
              data={MONTHS}
              name="방문자"
              format={(v) => `${num(v)}명`}
              axis={num}
              isInteger
            />
          </ChartFrame>
        </Panel>
        <Panel>
          <ChartFrame
            title="상태별 문서"
            headingLevel={2}
            summary="승인이 24건으로 가장 많습니다. 모두 47건입니다."
          >
            <Bars
              data={STATES}
              name="문서"
              format={(v) => `${num(v)}건`}
              axis={num}
              isInteger
            />
            <Legend
              label="상태별 문서 수"
              rows={STATES.map((s) => ({
                label: s.label,
                value: s.value,
                share: s.share,
                tone: s.tone,
              }))}
            />
          </ChartFrame>
        </Panel>
      </Columns>
    </OverviewPage>
  )
}
