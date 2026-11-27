// 2A 휴대폰 — 명세 70의 시험 줄 · 유즈케이스 · 틀 공통
import {
  addressCheck,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"

export default {
  slug: "frame-2a",
  path: "/screens/admin/review/1?frame=2a",
  tests: {
    ...stateTests(),
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
