// 잴 폴더 밖 시험 스크립트(결함 F16 — 웹 scripts/check-layout.mjs 꼴): DOM을 읽는 부품 자리 선택자.
// 앱 화면 코드가 아니라 조립 검사(덮기 「라. 안쪽 부름」) 대상이 아니다 — hook lint는 잴 폴더 안일 때만 조립 검사를 돌린다
export const panels = (page) => page.locator('[data-slot="panel"]').count()
