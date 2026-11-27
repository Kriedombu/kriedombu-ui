// 3A 목록 옆 상세 패널 — 명세 70의 시험 줄 · 유즈케이스 · 틀 공통
import {
  addressCheck,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"

export default {
  slug: "frame-3a",
  path: "/screens/admin/applications",
  tests: {
    ...stateTests(),
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
