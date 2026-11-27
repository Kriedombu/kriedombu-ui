import type { Part } from "../registry"

const group = "카드와 판"
export const CARD: Part[] = [
  {
    no: "48",
    slug: "panel",
    name: "Panel",
    title: "읽는 판",
    group,
    load: () => import("../_demos/panel"),
  },
  {
    no: "49",
    slug: "link-card",
    name: "LinkCard · LinkTiles",
    title: "누르는 카드 · 분류 타일",
    group,
    load: () => import("../_demos/link-card"),
  },
  {
    no: "50",
    slug: "product-card",
    name: "ProductCard",
    title: "상품 카드",
    group,
    load: () => import("../_demos/product-card"),
  },
  {
    no: "51",
    slug: "disclosure",
    name: "Disclosure · DisclosureGroup · LatestFold",
    title: "펼치는 카드 · 공지 접기",
    group,
    load: () => import("../_demos/disclosure"),
  },
  {
    no: "52",
    slug: "stat-tiles",
    name: "StatTiles",
    title: "숫자 타일",
    group,
    load: () => import("../_demos/stat-tiles"),
  },
  {
    no: "53",
    slug: "editable-section",
    name: "EditableSection · EditableSections",
    title: "제자리 고치는 구역",
    group,
    load: () => import("../_demos/editable-section"),
  },
  {
    no: "54",
    slug: "summary-panel",
    name: "SummaryPanel · AsidePanel · ActivityPanel",
    title: "요약 판 · 옆칸 · 활동 카드",
    group,
    load: () => import("../_demos/summary-panel"),
  },
  {
    no: "55",
    slug: "banner",
    name: "Banner",
    title: "배너 띠 · 얇은 안내 띠",
    group,
    load: () => import("../_demos/banner"),
  },
]
