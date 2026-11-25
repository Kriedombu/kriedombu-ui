import type { Part } from "../registry"

const notice = "알림"
const status = "상태 표시"
export const STATUS: Part[] = [
  {
    no: "64",
    slug: "toast",
    name: "Toast",
    title: "토스트",
    group: notice,
    load: () => import("../_demos/toast"),
  },
  {
    no: "65",
    slug: "alert",
    name: "Alert",
    title: "본문 알림",
    group: notice,
    load: () => import("../_demos/alert"),
  },
  {
    no: "116",
    slug: "error-summary",
    name: "ErrorSummary",
    title: "오류 요약",
    group: notice,
    load: () => import("../_demos/error-summary"),
  },
  {
    no: "66",
    slug: "command-result",
    name: "CommandResult",
    title: "명령 결과 자리",
    group: notice,
    load: () => import("../_demos/command-result"),
  },
  {
    no: "67",
    slug: "empty-state",
    name: "EmptyState",
    title: "빈 화면",
    group: notice,
    load: () => import("../_demos/empty-state"),
  },
  {
    no: "68",
    slug: "error-state",
    name: "ErrorState",
    title: "오류 · 없음 · 권한 화면",
    group: notice,
    load: () => import("../_demos/error-state"),
  },
  {
    no: "69",
    slug: "status-badge",
    name: "StatusBadge · Tag",
    title: "상태 배지 · 꼬리표",
    group: status,
    load: () => import("../_demos/status-badge"),
  },
  {
    no: "70",
    slug: "count-badge",
    name: "CountBadge",
    title: "수 배지",
    group: status,
    load: () => import("../_demos/count-badge"),
  },
  {
    no: "74",
    slug: "mark",
    name: "Mark · DueText",
    title: "됨/안 됨 · 남은 날",
    group: status,
    load: () => import("../_demos/mark"),
  },
]
