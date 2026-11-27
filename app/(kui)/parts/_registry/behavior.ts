import type { Part } from "../registry"

const group = "화면 없는 동작"
export const BEHAVIOR: Part[] = [
  {
    no: "104",
    slug: "attempt-key",
    name: "useAttemptKey",
    title: "한 시도 한 키",
    group,
    load: () => import("../_demos/attempt-key"),
  },
  {
    no: "105",
    slug: "save-form",
    name: "useReady · useSave · fieldsOf",
    title: "붙기 전 막기 · 폼 공통",
    group,
    load: () => import("../_demos/save-form"),
  },
  {
    no: "106",
    slug: "theme-mode",
    name: "useTheme · ThemeScript",
    title: "화면 모드 저장",
    group,
    load: () => import("../_demos/theme-mode"),
  },
]
