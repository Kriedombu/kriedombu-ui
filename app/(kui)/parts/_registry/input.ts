import type { Part } from "../registry"

const group = "입력"
export const INPUT: Part[] = [
  {
    no: "13",
    slug: "field",
    name: "Field",
    title: "입력 칸",
    group,
    load: () => import("../_demos/field"),
  },
  {
    no: "13",
    slug: "form-frame",
    name: "FormFrame",
    title: "폼 틀 · 묶음",
    group,
    load: () => import("../_demos/form-frame"),
  },
  {
    no: "14",
    slug: "text-area",
    name: "TextArea",
    title: "여러 줄 입력",
    group,
    load: () => import("../_demos/text-area"),
  },
  {
    no: "15",
    slug: "amount-input",
    name: "AmountInput",
    title: "금액 · 수 입력",
    group,
    load: () => import("../_demos/amount-input"),
  },
  {
    no: "16",
    slug: "quantity-field",
    name: "QuantityField",
    title: "수량 칸",
    group,
    load: () => import("../_demos/quantity-field"),
  },
  {
    no: "23",
    slug: "character-count",
    name: "CharacterCount",
    title: "글자 수 표시",
    group,
    load: () => import("../_demos/character-count"),
  },
  {
    no: "24",
    slug: "password-field",
    name: "PasswordField",
    title: "비밀번호 칸",
    group,
    load: () => import("../_demos/password-field"),
  },
  {
    no: "109",
    slug: "input-group",
    name: "InputGroup",
    title: "입력 앞뒤 붙임",
    group,
    load: () => import("../_demos/input-group"),
  },
]
