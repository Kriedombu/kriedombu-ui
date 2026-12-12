import type { Part } from "../registry"

const group = "사진"
export const PHOTO: Part[] = [
  {
    no: "89",
    slug: "photo",
    name: "Photo",
    title: "사진(실패 대비)",
    group,
    layer: "원자",
    load: () => import("../_demos/photo"),
  },
  {
    no: "110",
    slug: "aspect-ratio",
    name: "AspectRatio",
    title: "이미지 영역 비율",
    group,
    layer: "원자",
    load: () => import("../_demos/aspect-ratio"),
  },
  {
    no: "90",
    slug: "gallery",
    name: "Gallery",
    title: "사진 슬라이드",
    group,
    layer: "유기체",
    load: () => import("../_demos/gallery"),
  },
  {
    no: "91",
    slug: "rail",
    name: "Rail",
    title: "슬라이드",
    group,
    layer: "유기체",
    load: () => import("../_demos/rail"),
  },
  {
    no: "92",
    slug: "photo-manager",
    name: "PhotoManager",
    title: "사진 관리",
    group,
    layer: "유기체",
    load: () => import("../_demos/photo-manager"),
  },
]
