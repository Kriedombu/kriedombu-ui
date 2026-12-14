"use client"
import {
  AxisBars,
  Columns,
  OverviewPage,
  Panel,
  RadarChart,
} from "kriedombu-ui"

export const frame = "scene"

const AXES = ["기획", "설계", "개발", "검증", "문서화", "소통"]
const VALUES = [0.8, 0.65, 0.9, 0.55, 0.7, 0.6]

export default function Preview() {
  return (
    <OverviewPage header={{ title: "팀 역량" }}>
      <Columns>
        <Panel title="여섯 축" headingLevel={2}>
          <RadarChart
            label="팀 역량 지표"
            data={AXES.map((label, i) => ({ label, value: VALUES[i] }))}
          />
        </Panel>
        <Panel title="축별 값" headingLevel={2}>
          <AxisBars
            label="팀 역량 축별 값"
            data={AXES.map((label, i) => ({
              label,
              value: VALUES[i],
              start: "낮음",
              end: "높음",
            }))}
          />
        </Panel>
      </Columns>
    </OverviewPage>
  )
}
