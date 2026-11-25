import type { Part } from "../registry"

const notice = "알림"
export const STATUS: Part[] = [
  {
    no: "64",
    slug: "toast",
    name: "Toast",
    title: "토스트",
    group: notice,
    load: () => import("../_demos/toast"),
  },
  {
    no: "65",
    slug: "alert",
    name: "Alert",
    title: "본문 알림",
    group: notice,
    load: () => import("../_demos/alert"),
  },
]
