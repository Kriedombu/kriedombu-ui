// 셸 템플릿 데모 주소 — 서버 쪽(page.tsx)이 읽는 값이라 "use client" 파일 밖에 둔다(클라이언트 모듈의 값은 서버에서 참조 대리자)
export const FRAME_SLUGS = ["site-frame", "admin-frame", "plain-frame"] as const
export type FrameSlug = (typeof FRAME_SLUGS)[number]

/** 하단 고정 바 사례(결정 161 G14 — check:layout 10이 검사한다): bottom=bar(StickyBar 하나) · two(앱 바 + 저장 바 — 스택) ·
 *  app(앱 바 40 하나 — 어드민 앱의 하단 검토 바 형태 · 결함 F7 ⓑ: 문서 아래 여백 40 + 12 = 52).
 *  body=error(오류 페이지 — plain-frame) · list-detail(목록 옆 상세 — admin-frame 800+) · hero(첫 화면 밴드) · band(밴드 헤더 상세 — site-frame · 결정 161 G4:
 *  셸 main 안에서 밴드가 화면 끝까지 닿는지) · footer · footer-error · footer-long(plain-frame 바닥 — 짧은 FocusPage · 오류 페이지 · 긴 내용).
 *  없으면 템플릿 데모 그대로 */
export const FRAME_BODIES = [
  "error",
  "list-detail",
  "hero",
  "band",
  "footer",
  "footer-error",
  "footer-long",
] as const
/** 셸 슬롯(결정 161 G1 — site-frame): 없으면 판정한 슬롯 모두(위 밴드 · 검색 · 주요 액션 · 계정 · 푸터 여러 열 · 로고 행). settings는 꼭 받는 것 + 보기 설정(결정 214).
 *  bare는 꼭 받는 데이터만(로고 · 메뉴 · 푸터 줄) — 새 슬롯을 전달하지 않은 앱이 그대로인지. long은 본문을 길게(내리면 위 밴드가 사라지는지).
 *  bottom은 아래 내비게이션 바(123 BottomNav — 쓰는 앱 요청 · navWideFrom 768 · 본문 길게).
 *  admin-frame(결정 161 G2): 없으면 사용자 메뉴(user.items) · bare는 사람만(이름 · 보조 — items 없음) · long은 본문을 길게(문서가 내려가는 쪽 — 결함 F7) */
export const FRAME_SHELLS = ["bare", "long", "settings", "bottom"] as const
/** 보기 설정 슬롯 데모(shell=settings · 결정 214) — 고른 값은 주소 theme · density · radius */
export const FRAME_SET = {
  theme: ["default", "teal", "red", "amber", "violet", "slate"],
  density: ["compact", "regular", "roomy"],
  radius: ["base", "up"],
} as const
/** admin-frame 지금 위치를 앱이 정한 데모(결정 161 G2 current) — 주소와 다른 메뉴 링크 */
export const FRAME_CURRENTS = ["reports"] as const
/** admin-frame 접힘 기억 쿠키(앱이 맡음 — 데모가 정한 이름 · 이 데모 주소에만) */
export const FRAME_RAIL_COOKIE = "kui-frame-rail"
export type FrameQuery = {
  bottom?: "bar" | "two" | "app"
  body?: (typeof FRAME_BODIES)[number]
  shell?: (typeof FRAME_SHELLS)[number]
  current?: (typeof FRAME_CURRENTS)[number]
  set?: { theme?: string; density?: string; radius?: string }
  /** 컴포넌트 페이지 그림용 — 하이드레이션 뒤 설정 팝오버 · 메뉴 드로어를 연 채로(shell=settings) */
  open?: "settings" | "drawer"
}
