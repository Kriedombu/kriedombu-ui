// 셸 틀 견본 주소 — 서버 쪽(page.tsx)이 읽는 값이라 "use client" 파일 밖에 둔다(클라이언트 모듈의 값은 서버에서 참조 대리자)
export const FRAME_SLUGS = ["site-frame", "admin-frame", "plain-frame"] as const
export type FrameSlug = (typeof FRAME_SLUGS)[number]

/** 아래 고정 막대 사례(결정 161 G14 — check:layout 10이 잰다): bottom=bar(StickyBar 하나) · two(앱 막대 + 저장 막대 — 쌓음).
 *  body=error(오류 쪽 — plain-frame) · list-detail(목록 옆 상세 — admin-frame 800+) · hero(첫 화면 띠) · band(띠 머리 상세 — site-frame · 결정 161 G4:
 *  셸 main 안에서 띠가 화면 끝까지 닿는지). 없으면 틀 견본 그대로 */
export const FRAME_BODIES = ["error", "list-detail", "hero", "band"] as const
/** 셸 자리(결정 161 G1 — site-frame): 없으면 판정한 자리 모두(위 띠 · 검색 · 주요 행동 · 계정 · 바닥글 여러 열 · 로고 줄).
 *  bare는 꼭 받는 자료만(로고 · 메뉴 · 바닥글 줄) — 새 자리를 넘기지 않은 앱이 그대로인지. long은 본문을 길게(내리면 위 띠가 사라지는지) */
export const FRAME_SHELLS = ["bare", "long"] as const
export type FrameQuery = {
  bottom?: "bar" | "two"
  body?: (typeof FRAME_BODIES)[number]
  shell?: (typeof FRAME_SHELLS)[number]
}
