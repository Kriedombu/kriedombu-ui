// 검사할 폴더 밖 테스트 스크립트(결함 F16 — 웹 scripts/check-layout.mjs 형태): DOM을 읽는 컴포넌트 슬롯 선택자.
// 앱 화면 코드가 아니라 컴포지션 검사(오버라이드 「라. 딥 임포트」) 대상이 아니다 — hook lint는 검사할 폴더 안일 때만 컴포지션 검사를 돌린다
export const panels = (page) => page.locator('[data-slot="panel"]').count()
