import type { Part } from "../registry"

const group = "이동"
export const NAV: Part[] = [
  {
    no: "75",
    slug: "text-link",
    name: "TextLink",
    title: "글 링크",
    group,
    load: () => import("../_demos/text-link"),
  },
  {
    no: "76",
    slug: "breadcrumb",
    name: "Breadcrumb · SetCrumb",
    title: "현재 위치",
    group,
    load: () => import("../_demos/breadcrumb"),
  },
]
