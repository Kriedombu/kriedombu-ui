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
    no: "31",
    slug: "select",
    name: "Select · SortMenu",
    title: "선택 칸 · 정렬",
    group,
    load: () => import("../_demos/select"),
  },
  {
    no: "32",
    slug: "combo-box",
    name: "ComboBox",
    title: "검색 선택",
    group,
    load: () => import("../_demos/combo-box"),
  },
  {
    no: "33",
    slug: "multi-select",
    name: "MultiSelect",
    title: "여러 개 선택",
    group,
    load: () => import("../_demos/multi-select"),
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
