// 셸 틀 견본 주소 — 서버 쪽(page.tsx)이 읽는 값이라 "use client" 파일 밖에 둔다(클라이언트 모듈의 값은 서버에서 참조 대리자)
export const FRAME_SLUGS = ["site-frame", "admin-frame", "plain-frame"] as const
export type FrameSlug = (typeof FRAME_SLUGS)[number]
