// 템플릿 전용 — 사용하는 앱으로 파생할 때 지우는 것(보일러플레이트 CLAUDE.md 「사용하는 앱으로 파생할 때」 6). 잔재 검사(check:residue)가 이 목록이 남았는지 본다
// 보일러플레이트의 SAMPLE_CONTRACT(데모 목 · 데모 API 라우트 · 서버 조회 — 파생 테스트가 함께 지우던 목록)는 제거했다:
// 이 레포의 HTTP 목 API · lib/api는 결정 97로 뺐고(잔재 검사 5 마가 다시 생기면 실패), 파생 테스트(check:derive)는 제 목록(SAMPLE_SCREENS)으로 검사한다
export const TEMPLATE_ONLY = [
  "docs/backlog.md",
  "lib/sample",
  "lib/presets/samples",
  "app/(site)/(sample)",
  "app/(presets)",
  "scripts/paths/kit.json",
  "scripts/paths/sample.json",
]
