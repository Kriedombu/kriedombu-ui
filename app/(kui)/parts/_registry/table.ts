import type { Part } from "../registry"

const group = "표와 목록"
export const TABLE: Part[] = [
  {
    no: "39",
    slug: "data-table",
    name: "DataTable · RowMenu · Cell*",
    title: "표(좁으면 줄 목록) · 줄 메뉴",
    group,
    load: () => import("../_demos/data-table"),
  },
]
