import type { Part } from "../registry"

const group = "단추"
export const BUTTON: Part[] = [
  {
    no: "1",
    slug: "button",
    name: "Button",
    title: "단추",
    group,
    load: () => import("../_demos/button"),
  },
  {
    no: "2",
    slug: "button-link",
    name: "ButtonLink",
    title: "링크 단추",
    group,
    load: () => import("../_demos/button-link"),
  },
  {
    no: "12",
    slug: "busy-mark",
    name: "BusyMark",
    title: "처리 중 표시",
    group,
    load: () => import("../_demos/busy-mark"),
  },
]
