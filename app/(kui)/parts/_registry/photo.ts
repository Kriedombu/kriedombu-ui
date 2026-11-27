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
]
