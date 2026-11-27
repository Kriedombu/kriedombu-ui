import type { Part } from "../registry"

const group = "차트"
export const CHART: Part[] = [
  {
    no: "97",
    slug: "chart-bars",
    name: "ChartFrame · Bars · Legend",
    title: "차트 틀 · 막대",
    group,
    load: () => import("../_demos/chart-bars"),
  },
]
