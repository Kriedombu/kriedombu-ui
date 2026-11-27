import type { Part } from "../registry"

const group = "창과 시트"
export const OVERLAY: Part[] = [
  {
    no: "56",
    slug: "confirm-dialog",
    name: "ConfirmDialog",
    title: "확인 창",
    group,
    load: () => import("../_demos/confirm-dialog"),
  },
  {
    no: "57",
    slug: "form-dialog",
    name: "FormDialog",
    title: "입력 창 · 안내 창",
    group,
    load: () => import("../_demos/form-dialog"),
  },
  {
    no: "58",
    slug: "drawer",
    name: "Drawer",
    title: "서랍",
    group,
    load: () => import("../_demos/drawer"),
  },
  {
    no: "59",
    slug: "bottom-sheet",
    name: "BottomSheet",
    title: "아래 시트",
    group,
    load: () => import("../_demos/bottom-sheet"),
  },
  {
    no: "60",
    slug: "sticky-bar",
    name: "StickyBar",
    title: "아래 고정 막대",
    group,
    load: () => import("../_demos/sticky-bar"),
  },
  {
    no: "61",
    slug: "leave-guard",
    name: "LeaveGuard",
    title: "떠날 때 안내",
    group,
    load: () => import("../_demos/leave-guard"),
  },
  {
    no: "62",
    slug: "menu",
    name: "Popover · Menu",
    title: "말풍선 판 · 메뉴",
    group,
    load: () => import("../_demos/menu"),
  },
  {
    no: "63",
    slug: "tooltip",
    name: "Tooltip",
    title: "도움말 풍선",
    group,
    load: () => import("../_demos/tooltip"),
  },
]
