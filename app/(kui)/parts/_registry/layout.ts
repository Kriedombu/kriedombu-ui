import type { Part } from "../registry"

const group = "배치"
export const LAYOUT: Part[] = [
  {
    no: "93",
    slug: "container",
    name: "Container · Stack · Row · RowItem",
    title: "페이지 너비 · 스택",
    group,
    layer: "원자",
    load: () => import("../_demos/container"),
  },
  {
    no: "94",
    slug: "grid",
    name: "CardGrid · Columns · Split",
    title: "카드 그리드 · 두 열",
    group,
    layer: "원자",
    load: () => import("../_demos/grid"),
  },
  {
    no: "94",
    slug: "split-pane",
    name: "SplitPane",
    title: "크기 조절 분할 패널",
    group,
    layer: "분자",
    load: () => import("../_demos/split-pane"),
  },
  {
    no: "95",
    slug: "divider",
    name: "Divider",
    title: "구분선",
    group,
    layer: "원자",
    load: () => import("../_demos/divider"),
  },
  {
    no: "96",
    slug: "scroll-shadow",
    name: "ScrollShadow",
    title: "스크롤 그림자(바램)",
    group,
    layer: "원자",
    load: () => import("../_demos/scroll-shadow"),
  },
  {
    no: "114",
    slug: "page-vars",
    name: "usePageVar · useFocusInHeader",
    title: "페이지 변수(바 높이)",
    group,
    layer: "원자",
    load: () => import("../_demos/page-vars"),
  },
]
