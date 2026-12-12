// 셸 템플릿 데모 주소 — 서버 쪽(page.tsx)이 읽는 값이라 "use client" 파일 밖에 둔다(클라이언트 모듈의 값은 서버에서 참조 대리자)
export const FRAME_SLUGS = ["site-frame", "admin-frame", "plain-frame"] as const
export type FrameSlug = (typeof FRAME_SLUGS)[number]

/** 아래 고정 막대 사례(결정 161 G14 — check:layout 10이 잰다): bottom=bar(StickyBar 하나) · two(앱 막대 + 저장 막대 — 쌓음) ·
 *  app(앱 막대 40 하나 — 어드민 앱의 아래 검토 막대 꼴 · 결함 F7 ⓑ: 문서 아래 여백 40 + 12 = 52).
 *  body=error(오류 쪽 — plain-frame) · list-detail(목록 옆 상세 — admin-frame 800+) · hero(첫 화면 밴드) · band(밴드 머리 상세 — site-frame · 결정 161 G4:
 *  셸 main 안에서 밴드가 화면 끝까지 닿는지). 없으면 템플릿 데모 그대로 */
export const FRAME_BODIES = ["error", "list-detail", "hero", "band"] as const
/** 셸 자리(결정 161 G1 — site-frame): 없으면 판정한 자리 모두(위 밴드 · 검색 · 주요 액션 · 계정 · 푸터 여러 열 · 로고 줄).
 *  bare는 꼭 받는 자료만(로고 · 메뉴 · 푸터 줄) — 새 자리를 넘기지 않은 앱이 그대로인지. long은 본문을 길게(내리면 위 밴드가 사라지는지).
 *  admin-frame(결정 161 G2): 없으면 사용자 메뉴(user.items) · bare는 사람만(이름 · 보조 — items 없음) · long은 본문을 길게(문서가 내려가는 쪽 — 결함 F7) */
export const FRAME_SHELLS = ["bare", "long"] as const
/** admin-frame 지금 위치를 앱이 정한 데모(결정 161 G2 current) — 주소와 다른 메뉴 링크 */
export const FRAME_CURRENTS = ["reports"] as const
/** admin-frame 접힘 기억 쿠키(앱 몫 — 데모가 정한 이름 · 이 데모 주소에만) */
export const FRAME_RAIL_COOKIE = "kui-frame-rail"
export type FrameQuery = {
  bottom?: "bar" | "two" | "app"
  body?: (typeof FRAME_BODIES)[number]
  shell?: (typeof FRAME_SHELLS)[number]
  current?: (typeof FRAME_CURRENTS)[number]
}
