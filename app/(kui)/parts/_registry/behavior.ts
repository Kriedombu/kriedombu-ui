import type { Part } from "../registry"

const group = "화면 없는 동작"
export const BEHAVIOR: Part[] = [
  {
    no: "100",
    slug: "aria-router",
    name: "AriaRouter · AppLink · RouteAnnouncer",
    title: "링크 잇기 · 한국어",
    group,
    load: () => import("../_demos/aria-router"),
  },
  {
    no: "102",
    slug: "refocus",
    name: "refocusAfterOverlay · afterMenusClose",
    title: "초점 되돌리기",
    group,
    load: () => import("../_demos/refocus"),
  },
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
  {
    no: "107",
    slug: "reduced-motion",
    name: "useReducedMotion · ScrollTop",
    title: "움직임 줄이기 · 맨 위",
    group,
    load: () => import("../_demos/reduced-motion"),
  },
  {
    no: "108",
    slug: "focus-ring",
    name: "초점 고리 · 앵커 자리",
    title: "초점 고리 · 앵커 자리",
    group,
    load: () => import("../_demos/focus-ring"),
  },
  {
    no: "파일r",
    slug: "file-value",
    name: "FileValue",
    title: "파일 값",
    group: "상세 값",
    load: () => import("../_demos/file-value"),
  },
]
