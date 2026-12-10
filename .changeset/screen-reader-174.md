---
"kriedombu-ui": minor
---

화면 낭독기(NVDA 2026.3.2 · VoiceOver) 기록에서 나온 고칠 것을 고쳤습니다(결정 174 — 띄어쓰기 · 상태 · 이름 · 구조 · 결정 177–181). 그림은 읽기 전용 `ComboBox`와 주소 검색 칸 설명 글 말고는 바뀌지 않습니다.

- **`Panel` 뿌리 기본값이 `section`에서 `div`로 바뀝니다(D1).** 제목 있는 판이 모두 구역(region) 랜드마크가 되어 랜드마크 목록이 길어지던 것을 줄였습니다. 판은 제목(heading)으로 찾습니다. 페이지의 큰 갈래 하나처럼 구역이 꼭 필요한 판만 `as="section"`과 이름을 줍니다. `ActivityPanel`도 따릅니다. `PhotoManager`는 명세대로 `section`을 유지합니다.
- `SiteFrame` · `AdminFrame`의 첫 초점에 「본문 바로 가기」 링크가 생깁니다(D4). `#main`으로 가고, 초점 전에는 보이지 않습니다. 앱이 따로 그리던 본문 바로 가기가 있으면 걷어야 두 번 나오지 않습니다.
- `SideNav` 뿌리가 `aside`에서 `div`로 바뀝니다(D2). 안의 「주 메뉴」 `nav`가 랜드마크입니다.
- `FilterBar` · `ListPanel` 도구 줄 안의 `SearchField`는 `form`에 검색 역할 · 이름을 달지 않습니다(D3 — 검색 안의 검색).
- `ErrorSummary` 제목이 `h2`입니다(D5). `Bars` · `AreaChart`는 그림 값을 감춘 자료 표로도 냅니다(D6).
- 보이는 띄어쓰기가 낭독에서 사라지지 않습니다(A). 감춘 글 앞뒤에 공백을 두고(`.kui-sr-only`), 칸 사이에는 감춘 공백(`SrGap`)을 둡니다. 린트 `kui-local/sr-gap`과 `check:a11y` 낭독 경계 검사가 다시 생기지 않게 막습니다.
- 블록(표)을 싸는 감춤은 공백 없는 `.kui-sr-block`을 씁니다(결정 183). 블록 앞뒤 · 블록 사이의 감춘 공백을 NVDA가 「빈줄」로 읽었습니다 — `Bars` · `AreaChart` 감춘 자료 표 앞뒤 · `Banner` 제목과 설명 사이. 린트 `kui-local/sr-blank`와 `check:a11y` 빈줄 검사가 막습니다. 그림은 그대로입니다.
- 낭독기가 말하지 않던 상태를 말합니다(B). 고르기 오류 「입력 오류」 · 찜 처리 중 · 필터 체크 줄 「선택됨 / 선택 안 됨」 · 「하나 이상」 묶음 필수 · 표 고르기 열 「선택」이 들리고, 지금 위치는 `aria-current`로 알립니다. 정렬 못 하는 표 머리에는 누름 처리기를 달지 않습니다(E2).
- **`ComboBox`는 초점만으로 목록을 열지 않습니다(결정 182).** Tab으로 들어오면 닫힌 채이고 ↓ · Alt+↓로 엽니다. 칸을 누르면 모든 보기가 열립니다. 초점에 열린 목록이 바깥을 감춰 낭독기가 칸에 갇히던 것을 고쳤습니다.
- **읽기 전용 `ComboBox`는 입력 칸 대신 이름표와 값 글로 그립니다(결정 182).** 낭독기가 readonly 콤보를 「편집 가능」으로 읽었습니다. `name`을 주면 값은 숨은 입력으로 폼에 나갑니다. 그림이 바뀝니다.
- `RadioGroup` · `ChoiceCard`(하나) · `SegmentedControl` · `DateField` · `DateRange` · `TimeField`의 읽기 전용은 이름 끝에 「읽기 전용」을 감춘 글로 붙입니다(결정 184 — NVDA가 이 역할들의 읽기 전용을 말하지 않음). 그림은 그대로입니다.
- 같은 말을 두 번 읽지 않고, 그림 · 기호만이던 정보를 말로 냅니다(C). 빈 값 「—」는 `EmptyValue`(「값 없음」)로 읽습니다. `Meter` · `ProgressBar`는 역할 · 값 · 이름을 막대에 둡니다. 알림 종류(제목 맨 앞 — `ErrorSummary` · `CommandResult` 묶음 이름도 「오류 …」 · 「성공 …」로 시작) · 줄 안 수 배지(「n개」)는 감춘 글로 읽고, 주소 검색 칸은 `aria-haspopup="dialog"`를 답니다.
- 화면 글(`copy`)에 키를 더합니다(빼거나 바꾼 키는 없습니다): `select.invalid` · `filter.on` · `filter.off` · `table.selectColumn` · `file.retryOne` · `alert.kind` · `nav.skip`.

옮기는 법 — 판을 구역 랜드마크로 쓰던 곳:

```tsx
// 전 — 제목만 주면 구역이 되었습니다
<Panel title="배송 정보">…</Panel>

// 지금 — 구역이 꼭 필요할 때만 뿌리와 이름을 줍니다
<Panel as="section" title="배송 정보">…</Panel>
```
