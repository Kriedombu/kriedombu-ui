// 템플릿 전용 — 잎으로 파생할 때 지우는 것(CLAUDE.md 「잎으로 파생할 때」 6). 잔재 검사 · 파생 시험이 이 목록 하나를 쓴다
// - TEMPLATE_ONLY: 잎에 있으면 안 되는 것 — 잔재 검사(잎 모드)가 남았는지 본다
// - SAMPLE_CONTRACT: 견본 계약을 쓰는 코드 — 6에서 함께 지우고 7에서 잎 계약으로 새로 쓴다(같은 이름으로 다시 생길 수 있어 잔재 검사는 보지 않는다).
//   함께 지우지 않으면 남은 코드가 지운 견본을 불러 컴파일이 깨진다(backlog 60): 견본 목 · 견본 API 라우트 · 서버 조회
export const TEMPLATE_ONLY = [
  "docs/backlog.md",
  "lib/sample",
  "lib/presets/samples",
  "app/(site)/(sample)",
  "app/(presets)",
  "scripts/paths/kit.json",
  "scripts/paths/sample.json",
]

export const SAMPLE_CONTRACT = [
  // 견본 목 — lib/mock/http.ts(도메인 없음)는 남긴다
  "lib/mock/service.ts",
  "lib/mock/store.ts",
  // 견본 API 라우트(검토 전용 app/api/review — 목 리셋 · 시험 로그인(backlog 55) · 쪽 크기 상한(backlog 51) 포함 — 견본 목 상태 · 사용자를 쓴다)
  "app/api/items",
  "app/api/locations",
  "app/api/me",
  "app/api/requests",
  "app/api/settings",
  "app/api/review",
  // 서버 조회 — 견본 목을 부른다
  "lib/api/server.ts",
]
