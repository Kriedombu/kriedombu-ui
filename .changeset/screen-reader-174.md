---
"kriedombu-ui": minor
---

화면 낭독기(NVDA 2026.3.2 · VoiceOver) 기록에서 나온 고칠 것을 고쳤습니다(결정 174 — 띄어쓰기 · 상태 · 이름 · 구조 · 결정 177–181). 그림은 바뀌지 않습니다(16조합 12,128조각 모두 같음).

- **`Panel` 뿌리 기본값이 `section`에서 `div`로 바뀝니다(D1).** 제목 있는 판이 모두 구역(region) 랜드마크가 되어 랜드마크 목록이 길어지던 것을 줄였습니다. 판은 제목(heading)으로 찾습니다. 페이지의 큰 갈래 하나처럼 구역이 꼭 필요한 판만 `as="section"`과 이름을 줍니다. `ActivityPanel`도 따릅니다. `PhotoManager`는 명세대로 `section`을 유지합니다.
- `SiteFrame` · `AdminFrame`의 첫 초점에 「본문 바로 가기」 링크가 생깁니다(D4). `#main`으로 가고, 초점 전에는 보이지 않습니다. 앱이 따로 그리던 본문 바로 가기가 있으면 걷어야 두 번 나오지 않습니다.
- `SideNav` 뿌리가 `aside`에서 `div`로 바뀝니다(D2). 안의 「주 메뉴」 `nav`가 랜드마크입니다.
- `FilterBar` · `ListPanel` 도구 줄 안의 `SearchField`는 `form`에 검색 역할 · 이름을 달지 않습니다(D3 — 검색 안의 검색).
- `ErrorSummary` 제목이 `h2`입니다(D5). `Bars` · `AreaChart`는 그림 값을 감춘 자료 표로도 냅니다(D6).
- 보이는 띄어쓰기가 낭독에서 사라지지 않습니다(A). 감춘 글 앞뒤에 공백을 두고(`.kui-sr-only`), 칸 사이에는 감춘 공백(`SrGap`)을 둡니다. 린트 `kui-local/sr-gap`과 `check:a11y` 낭독 경계 검사가 다시 생기지 않게 막습니다.
- 낭독기가 말하지 않던 상태를 말합니다(B). 고르기 오류 「입력 오류」 · 찜 처리 중 · 필터 체크 줄 「선택됨 / 선택 안 됨」 · 읽기 전용 콤보 · 「하나 이상」 묶음 필수 · 표 고르기 열 「선택」이 들리고, 지금 위치는 `aria-current`로 알립니다. 정렬 못 하는 표 머리에는 누름 처리기를 달지 않습니다(E2).
- 같은 말을 두 번 읽지 않고, 그림 · 기호만이던 정보를 말로 냅니다(C). 빈 값 「—」는 `EmptyValue`(「값 없음」)로 읽습니다. `Meter` · `ProgressBar`는 역할 · 값 · 이름을 막대에 둡니다. 알림 종류 · 줄 안 수 배지(「n개」)는 감춘 글로 읽고, 주소 검색 칸은 `aria-haspopup="dialog"`를 답니다.
- 화면 글(`copy`)에 키를 더합니다(빼거나 바꾼 키는 없습니다): `select.invalid` · `filter.on` · `filter.off` · `table.selectColumn` · `file.retryOne` · `alert.kind` · `nav.skip`.

옮기는 법 — 판을 구역 랜드마크로 쓰던 곳:

```tsx
// 전 — 제목만 주면 구역이 되었습니다
<Panel title="배송 정보">…</Panel>

// 지금 — 구역이 꼭 필요할 때만 뿌리와 이름을 줍니다
<Panel as="section" title="배송 정보">…</Panel>
```
