import type { Part } from "../registry"

const group = "선택"
export const CHOICE: Part[] = [
  {
    no: "28",
    slug: "checkbox",
    name: "Checkbox · CheckboxGroup",
    title: "체크박스 · 묶음",
    group,
    load: () => import("../_demos/checkbox"),
  },
  {
    no: "29",
    slug: "radio-group",
    name: "RadioGroup",
    title: "라디오 묶음",
    group,
    load: () => import("../_demos/radio-group"),
  },
  {
    no: "30",
    slug: "choice-card",
    name: "ChoiceCard",
    title: "선택 칸(카드형)",
    group,
    load: () => import("../_demos/choice-card"),
  },
  {
    no: "34",
    slug: "switch",
    name: "Switch",
    title: "스위치",
    group,
    load: () => import("../_demos/switch"),
  },
]
