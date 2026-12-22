// 123 아래 내비게이션 바 — 항목 수 약속(셋에서 다섯). 브라우저 테스트는 검토 빌드(운영)에서 돌아 개발 오류가 나오지 않으므로
// 조건은 이 파일 하나에 두고 scripts/bottom-nav-items.test.mjs가 검사한다
// 근거: Material 3 Navigation bar 「3–5 destinations」(셋 아래는 탭 · 다섯 위는 내비게이션 드로어) · Apple HIG Tab bars(좁은 너비에서 다섯 넘으면 「더 보기」)

/** 가장 적은 항목 수 — 둘이면 탭(Tabs · StatusTabs)이 맞다 */
export const BOTTOM_NAV_MIN = 3
/** 가장 많은 항목 수 — 넘으면 이름이 좁아 잘린다(드로어 메뉴로) */
export const BOTTOM_NAV_MAX = 5

/** 항목 수가 약속 밖이면 그 이유 글, 안이면 null */
export function bottomNavCountError(count: number): string | null {
  if (count < BOTTOM_NAV_MIN)
    return `BottomNav: 항목은 ${BOTTOM_NAV_MIN}개 이상입니다(지금 ${count}개) — 둘 이하는 탭(StatusTabs)을 씁니다`
  if (count > BOTTOM_NAV_MAX)
    return `BottomNav: 항목은 ${BOTTOM_NAV_MAX}개 이하입니다(지금 ${count}개) — 나머지는 드로어 메뉴(SiteFrame nav)에 둡니다`
  return null
}
