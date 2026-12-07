// 셸 틀 견본 주소 — 서버 쪽(page.tsx)이 읽는 값이라 "use client" 파일 밖에 둔다(클라이언트 모듈의 값은 서버에서 참조 대리자)
export const FRAME_SLUGS = ["site-frame", "admin-frame", "plain-frame"] as const
export type FrameSlug = (typeof FRAME_SLUGS)[number]

/** 아래 고정 막대 사례(결정 161 G14 — check:layout 10이 잰다): bottom=bar(StickyBar 하나) · two(앱 막대 + 저장 막대 — 쌓음).
 *  body=error(오류 쪽 — plain-frame) · list-detail(목록 옆 상세 — admin-frame 800+). 없으면 틀 견본 그대로 */
export type FrameQuery = {
  bottom?: "bar" | "two"
  body?: "error" | "list-detail"
}
