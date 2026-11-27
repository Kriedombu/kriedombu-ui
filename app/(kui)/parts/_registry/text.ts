import type { Part } from "../registry"

const group = "글과 값"
export const TEXT: Part[] = [
  {
    no: "85",
    slug: "truncate",
    name: "Truncate · Wrap",
    title: "긴 글 자르기 · 줄바꿈",
    group,
    load: () => import("../_demos/truncate"),
  },
  {
    no: "86",
    slug: "num",
    name: "Num · EmptyValue",
    title: "숫자 글 · 빈 값",
    group,
    load: () => import("../_demos/num"),
  },
]
