import type { Part } from "../registry"

const group = "창과 시트"
export const OVERLAY: Part[] = [
  {
    no: "56",
    slug: "confirm-dialog",
    name: "ConfirmDialog",
    title: "확인 창",
    group,
    load: () => import("../_demos/confirm-dialog"),
  },
]
