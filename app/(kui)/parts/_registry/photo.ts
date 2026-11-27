import type { Part } from "../registry"

const group = "사진"
export const PHOTO: Part[] = [
  {
    no: "89",
    slug: "photo",
    name: "Photo",
    title: "사진(실패 대비)",
    group,
    load: () => import("../_demos/photo"),
  },
  {
    no: "110",
    slug: "aspect-ratio",
    name: "AspectRatio",
    title: "비율 틀",
    group,
    load: () => import("../_demos/aspect-ratio"),
  },
  {
    no: "90",
    slug: "gallery",
    name: "Gallery",
    title: "사진 넘김",
    group,
    load: () => import("../_demos/gallery"),
  },
  {
    no: "91",
    slug: "rail",
    name: "Rail",
    title: "슬라이드",
    group,
    load: () => import("../_demos/rail"),
  },
  {
    no: "92",
    slug: "photo-manager",
    name: "PhotoManager",
    title: "사진 관리",
    group,
    load: () => import("../_demos/photo-manager"),
  },
]
