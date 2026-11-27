import type { Part } from "../registry"

const group = "이동"
export const NAV: Part[] = [
  {
    no: "75",
    slug: "text-link",
    name: "TextLink",
    title: "글 링크",
    group,
    load: () => import("../_demos/text-link"),
  },
  {
    no: "76",
    slug: "breadcrumb",
    name: "Breadcrumb · SetCrumb",
    title: "현재 위치",
    group,
    load: () => import("../_demos/breadcrumb"),
  },
  {
    no: "77",
    slug: "tabs",
    name: "Tabs",
    title: "탭",
    group,
    load: () => import("../_demos/tabs"),
  },
  {
    no: "79",
    slug: "stepper",
    name: "Stepper",
    title: "단계 표시",
    group,
    load: () => import("../_demos/stepper"),
  },
  {
    no: "80",
    slug: "top-nav",
    name: "StickyHeader · NavLinks · NavDrawer · HeaderIconLink",
    title: "위 이동 막대(뼈대)",
    group,
    load: () => import("../_demos/top-nav"),
  },
  {
    no: "81",
    slug: "side-nav",
    name: "SideNav",
    title: "옆 이동 막대(뼈대)",
    group,
    load: () => import("../_demos/side-nav"),
  },
  {
    no: "82",
    slug: "footer",
    name: "Footer",
    title: "바닥글(뼈대)",
    group,
    load: () => import("../_demos/footer"),
  },
  {
    no: "120",
    slug: "prev-next",
    name: "PrevNext",
    title: "앞뒤 항목 이동",
    group,
    load: () => import("../_demos/prev-next"),
  },
]
