import type { Part } from "../registry"

const group = "글과 값"
export const TEXT: Part[] = [
  {
    no: "84",
    slug: "price",
    name: "Price",
    title: "금액 · 묶음 글",
    group,
    load: () => import("../_demos/price"),
  },
  {
    no: "85",
    slug: "truncate",
    name: "Truncate · Wrap",
    title: "긴 글 자르기 · 줄바꿈",
    group,
    load: () => import("../_demos/truncate"),
  },
  {
    no: "86",
    slug: "num",
    name: "Num · EmptyValue",
    title: "숫자 글 · 빈 값",
    group,
    load: () => import("../_demos/num"),
  },
  {
    no: "87",
    slug: "lists",
    name: "BulletList · NumberList",
    title: "점 목록 · 번호 목록",
    group,
    load: () => import("../_demos/lists"),
  },
  {
    no: "88",
    slug: "avatar",
    name: "Avatar · Person",
    title: "얼굴 사진 · 사람",
    group,
    load: () => import("../_demos/avatar"),
  },
  {
    no: "112",
    slug: "code-kbd",
    name: "Code · Kbd",
    title: "코드 글 · 글쇠",
    group,
    load: () => import("../_demos/code-kbd"),
  },
  {
    no: "118",
    slug: "prose",
    name: "Prose",
    title: "긴 글 본문",
    group,
    load: () => import("../_demos/prose"),
  },
  {
    no: "119",
    slug: "quote",
    name: "Quote",
    title: "인용 글",
    group,
    load: () => import("../_demos/quote"),
  },
]
