// 쓰는 법 — 차트(97-99) · 원문 docs/명세/40-카드-사진-배치-차트.md
import type { Usage } from "../usage.ts"

export const CHART: Record<string, Usage> = {
  "chart-bars": {
    when: "기간 추이 · 상태별 건수 — 제목 + 글 요약 + 막대 차트(+ 범례)",
    avoid: "값 몇 개는 StatTiles · 비율은 DonutChart",
    props: [
      {
        name: "summary",
        of: "ChartFrame",
        note: "글 요약 — 차트를 못 보는 사람도 읽음",
      },
      {
        name: "data",
        of: "Bars",
        note: '막대 — { label, value, range? }. 날짜 축 label은 dateText(날, { style: "short", today }) 「10.12」(다른 해만 「2025.12.29」), 툴팁 · 글 요약의 기간 range는 dateRangeText 「11.16 - 11.22」(결정 162 G19)',
      },
      { name: "format", of: "Bars", note: "값 표시 형식(「1.2만원」)" },
      { name: "rows", of: "Legend", note: "범례 줄" },
    ],
    code: `import { Bars, ChartFrame, dateRangeText, dateText } from "kriedombu-ui"

const axis = { style: "short", today } as const
const week = { label: dateText(from, axis), range: dateRangeText(from, to, axis), value: orders }

<ChartFrame title="최근 4주 주문" summary={\`가장 많은 주는 \${week.range}입니다\`}>
  <Bars name="주문 수" data={[week]} />
</ChartFrame>`,
  },
  "chart-area-donut": {
    when: "영역 — 이어지는 추이 · 도넛 — 전체 가운데 몫",
    avoid: "칸이 적으면 Bars · 조각이 많으면 DetailList",
    props: [
      {
        name: "data",
        of: "AreaChart",
        note: '점 — { label, value, range? }. 날짜 축 label은 dateText(날, { style: "short", today }) 「11.01」 · 툴팁 range는 dateText(날)(결정 162 G19)',
      },
      { name: "data", of: "DonutChart", note: "조각 — { id, label, value }" },
      { name: "totalLabel", of: "DonutChart", note: "가운데 합계 이름" },
      { name: "format", of: "DonutChart", note: "값 표시 형식" },
    ],
    code: `import { ChartFrame, DonutChart } from "kriedombu-ui"

<ChartFrame title="결제 수단" summary="카드가 62%입니다">
  <DonutChart data={methods} legendLabel="결제 수단 몫" totalLabel="전체" />
</ChartFrame>`,
  },
  "radar-chart": {
    when: "여섯 축의 값을 육각형으로 — 맛 지표(다른 업종도 여섯 축이면)",
    avoid: "축이 여섯이 아니면 Bars",
    props: [
      {
        name: "data",
        of: "RadarChart",
        note: "여섯 축 — { label, value(0-1) }",
      },
      { name: "label", of: "RadarChart", note: "그래프 이름" },
      { name: "formatValue", of: "RadarChart", note: "값 표시 형식" },
      {
        name: "data",
        of: "AxisBars",
        note: "같은 값을 막대 줄로(좁은 너비 · 읽기)",
      },
    ],
    code: `import { RadarChart } from "kriedombu-ui"

<RadarChart label="맛 지표" data={taste} />`,
  },
}
