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
  {
    no: "41",
    slug: "pagination",
    name: "Pagination",
    title: "페이지 번호",
    group,
    load: () => import("../_demos/pagination"),
  },
  {
    no: "42",
    slug: "list",
    name: "List · ListRow",
    title: "줄 목록",
    group,
    load: () => import("../_demos/list"),
  },
  {
    no: "42-2",
    slug: "line-card",
    name: "LineCardList · LineCard",
    title: "담은 줄 카드",
    group,
    load: () => import("../_demos/line-card"),
  },
  {
    no: "43",
    slug: "undo-list",
    name: "UndoList",
    title: "지우고 실행 취소하는 목록",
    group,
    load: () => import("../_demos/undo-list"),
  },
  {
    no: "44",
    slug: "detail-list",
    name: "DetailList · DetailRow",
    title: "이름 - 값 목록",
    group,
    load: () => import("../_demos/detail-list"),
  },
  {
    no: "45",
    slug: "totals-list",
    name: "TotalsList",
    title: "합계 표",
    group,
    load: () => import("../_demos/totals-list"),
  },
  {
    no: "46",
    slug: "timeline",
    name: "Timeline",
    title: "진행 이력",
    group,
    load: () => import("../_demos/timeline"),
  },
]
