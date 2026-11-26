import type { Part } from "../registry"

const group = "배치"
export const LAYOUT: Part[] = [
  {
    no: "93",
    slug: "container",
    name: "Container · Stack · Row",
    title: "페이지 폭 · 쌓기",
    group,
    load: () => import("../_demos/container"),
  },
  {
    no: "95",
    slug: "divider",
    name: "Divider",
    title: "나눔선",
    group,
    load: () => import("../_demos/divider"),
  },
  {
    no: "114",
    slug: "page-vars",
    name: "usePageVar · useFocusInHeader",
    title: "페이지 변수(막대 높이)",
    group,
    load: () => import("../_demos/page-vars"),
  },
]
