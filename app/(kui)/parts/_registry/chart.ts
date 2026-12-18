import type { Part } from "../registry"

const group = "차트"
export const CHART: Part[] = [
  {
    no: "97",
    slug: "chart-bars",
    name: "ChartFrame · Bars · Legend",
    title: "차트 템플릿 · 막대",
    group,
    layer: "유기체",
    load: () => import("../_demos/chart-bars"),
  },
  {
    no: "98",
    slug: "chart-area-donut",
    name: "AreaChart · DonutChart",
    title: "영역 · 도넛 차트",
    group,
    layer: "유기체",
    load: () => import("../_demos/chart-area-donut"),
  },
  {
    no: "99",
    slug: "radar-chart",
    name: "RadarChart · AxisBars",
    title: "맛 그래프 · 축 막대",
    group,
    layer: "분자",
    load: () => import("../_demos/radar-chart"),
  },
  {
    no: "99-2",
    slug: "gantt",
    name: "Gantt",
    title: "간트 — 작업 일정 막대",
    group,
    layer: "유기체",
    load: () => import("../_demos/gantt"),
  },
]
