// 크기 0 스켈레톤 검사(2026-12-19) — 불러오는 중 자리가 그려지지 않는 꼴을 찾는다. check:common(컴포넌트 페이지 · 너비마다) · check:a11y(샘플 화면 상태 경로 포함 · 장마다)가 부른다
// 원인 꼴: 스켈레톤의 %(줄 너비 · 네모 높이 100%)가 내용 맞춤 부모 안에서 0으로 접힘 —
//   StatTiles 링크 꼴(세로 flex · align-items: flex-start)의 값 칸 너비 0 · 템플릿 본문 · 사이드 영역과 앱 래퍼(높이 없음)의 네모 높이 0
// 보는 것: 보이는 .kui-skeleton(조상이 숨긴 반응형 꼴은 checkVisibility로 뺌)의 너비 · 높이가 1 아래면 위반

/** [{ where }] — 크기 0인 보이는 스켈레톤 */
export async function flatSkeletons(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".kui-skeleton")]
      .filter((e) => e.checkVisibility({ visibilityProperty: true }))
      .filter((e) => {
        const b = e.getBoundingClientRect()
        return b.width < 1 || b.height < 1
      })
      .map((e) => {
        const b = e.getBoundingClientRect()
        const demo = e.closest("[data-demo]")?.getAttribute("data-demo")
        return {
          where: `${demo ? `${demo}/` : ""}${e.parentElement?.className.split(" ")[0] ?? ""} ${Math.round(b.width)}x${Math.round(b.height)}`,
        }
      })
  )
}
