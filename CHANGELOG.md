# kriedombu-ui

## 0.7.0

### Minor Changes

- 835668d: 화면 낭독기(NVDA 2026.3.2 · VoiceOver) 기록에서 나온 고칠 것을 고쳤습니다(결정 174 — 띄어쓰기 · 상태 · 이름 · 구조 · 결정 177–181). 그림은 읽기 전용 `ComboBox`와 주소 검색 칸 설명 글 말고는 바뀌지 않습니다.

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

### Patch Changes

- 91f2c3b: NVDA가 빈 자리를 「빈줄」로 읽던 것을 고쳤습니다(결정 189).

  - `CommandResultSlot`은 초점을 옮길 때(`show(결과, { focus: true })`)만 `tabIndex={-1}`을 달고 초점이 떠나면 뗍니다. 앱이 이 자리에 직접 `focus()`를 부르던 곳은 `show`의 `focus`로 바꿔야 합니다.
  - 탭이 모두 막힌 `Tabs`의 빈 판에는 초점이 서지 않습니다.

- 0f7e564: 고스트 클릭을 막습니다. 누름으로 창이 닫히거나 버튼이 사라진 뒤, 같은 더블클릭의 둘째 누름이 그 자리에 새로 온 다른 컨트롤(닫힌 창 아래 줄의 버튼 · 맨 위로 버튼 아래 본문)을 누르던 것을 고쳤습니다. 앱 뿌리의 `NextRouter`(`AriaRouter`)가 켜므로 앱에서 바꿀 것은 없습니다. 더블클릭인가는 운영 체제의 판정(클릭 수 — 더블클릭 속도 설정)을 따르므로, 따로 누른 클릭과 같은 컨트롤의 더블클릭, 500ms가 지난 누름, 키보드는 그대로입니다.
- 49177c0: NVDA가 나란히 선 글을 「재고 있음신상품」처럼 붙여 읽던 것을 고쳤습니다(결정 194).

  - `StatusBadge` · `Tag` · `Mark` · `DueText`의 글 앞뒤와 `ProductCard` 배지 자리 · `CellStack` · `DetailList` 풀이 · `StickyBarItem` · `FileList` · `FileValue`의 글 사이에 보이지 않는 낭독 경계를 두었습니다. 모양은 그대로입니다.
  - `Price`는 `role="paragraph"`를 답니다.
  - `ProductCard`에 배지를 둘 이상 넘기면 배지 자리 안에 감춘 요소가 섞입니다. 배지를 자식 순서로 찾던 시험은 고쳐야 합니다.

- 4e34d74: VoiceOver가 번호가 든 `OTPField`에 갇혀 다음 글로 넘어가지 못하던 것을 고쳤습니다(결정 190).
- 894f58b: `PhotoManager`에서 사진을 옮기거나(위로 · 아래로) 바꾼(변경) 뒤 초점이 같은 사진의 단추로 돌아옵니다. 느린 기기에서는 바뀐 목록이 그려지기 전에 초점을 줘, 곧 사라질 단추나 제목으로 초점이 가던 것을 고쳤습니다. 그림은 그대로입니다.

## 0.6.1

### Patch Changes

- 5301ecf: 결함 F17 — DataTable 줄 목록(좁은 폭)의 값 칸 · 제목 칸에서 `CellText`(16rem) · `CellLink`(18rem)가 칸보다 넓으면 칸 밖으로 나가던 것을 칸 안 말줄임으로. `Truncate`의 `maxWidth`는 이제 CSS 변수 `--kui-truncate-max`로 넘어가고, 줄 목록에서만 `min(최대, 100%)`로 묶는다(표 칸 · 격자 열은 고정 최대 폭 그대로 — 열이 글 전체 폭으로 늘지 않음).

## 0.6.0

### Minor Changes

- 4b39c64: 가운데 한 장 틀(`FocusPage`)이 판과 페이지 제목을 그립니다 — `header` · `top` · `notice`(결정 162 · 빈틈 G15).

  - `header`(제목 · 설명 · `isHidden`만)를 주면 틀이 판(`Panel`)을 그리고 판 안 맨 위에 제목 h1(`--kui-t` 700 — 다른 페이지 틀 제목과 같은 크기)과 설명(`--kui-x` 흐린 색)을 둡니다. 제목 ↔ 설명 · 머리 ↔ 폼 사이는 `--kui-k`입니다. `children`은 판 안 내용(폼)입니다.
  - `top`은 판 위 앱 노드(로고 줄 — 고리 + 이름)이고, `notice`는 판 밖 위 알림 자리(로그인 실패 `Alert`)입니다. 한 열 사이는 16 그대로입니다.
  - 상태 · 번호 · 띠 · 제목 크기 · 머리 행동은 받지 않습니다(tsc 오류).
  - 조립 린트 `no-page-skeleton`이 `SectionHead level={1}`도 빨강으로 칩니다 — 페이지 제목(h1)을 구역 머리로 만드는 두 번째 길이었습니다. 메시지가 `FocusPage header.title`을 안내합니다.
  - `header` 없이 쓰던 옛 꼴(`children`이 한 열 그대로 — 판을 앱이 그림)도 받습니다. 이때 `top` · `notice`는 `children` 앞에 섭니다.

  옮기는 법 — 판 안 `SectionHead level={1}`이나 날 `h1`로 제목을 그리던 로그인 화면:

  ```tsx
  // 전
  <FocusPage>
    <p>{logo}</p>
    {failed && <Alert … />}
    <Panel as="div">
      <SectionHead title="로그인" level={1} description="관리자 계정으로 들어갑니다." />
      <form>…</form>
    </Panel>
  </FocusPage>
  // 뒤
  <FocusPage
    header={{ title: "로그인", description: "관리자 계정으로 들어갑니다." }}
    top={<p>{logo}</p>}
    notice={failed && <Alert … />}
  >
    <form>…</form>
  </FocusPage>
  ```

  제목 크기가 `SectionHead`(`--kui-s`)에서 `--kui-t`로 한 단계 커집니다.

- b7d193a: 상세 틀(`DetailPage`)의 머리를 옆칸 맨 위에 둘 수 있습니다 — `headerAt`(결정 162 · 빈틈 G16).

  - `headerAt`은 `"top"`(기본 — 두 칸 위 전체 폭)과 `"aside"` 둘뿐입니다. 자료는 같은 `header` 하나이고, `"aside"`면 틀이 옆칸 맨 위에 머리(제목 h1 · 설명 · 번호 · 상태)를 그립니다 — 상품 상세처럼 제목이 사진 옆에 서는 화면입니다.
  - 옆칸 머리는 옆칸 자리 안이라 `asideSticky`면 함께 따라옵니다. 좁은 폭(한 열)에서는 옆칸이 본문 아래로 가므로 사진 → 제목 → 구매 칸 순서입니다.
  - `"aside"`면 머리 행동(`primaryAction` · `secondaryActions`) · 띠(`header.band`) · 상위 링크(`header.parentLink`)를 받지 않고, `aside`가 있어야 합니다(tsc 오류). 구매 버튼은 옆칸 내용으로 둡니다.
  - 불러오는 중(`loading`)에는 옆칸이 뼈대 묶음이라, 틀이 읽는 프로그램만 읽는 제목(h1)을 따로 둡니다.

  옮기는 법 — 옆칸 맨 위에 날 `h1`을 손으로 그리던 상품 상세:

  ```tsx
  // 전
  <DetailPage asideWidth="half" aside={<>{/* kui-allow no-page-skeleton: … */}<h1>{name}</h1><p>{spec}</p><Price … /></>}>
  // 뒤
  <DetailPage headerAt="aside" header={{ title: name, description: spec }} asideWidth="half" aside={<Price … />}>
  ```

  제목과 설명 사이는 머리 줄 값(4)입니다.

- 37e761e: 상세 틀(`DetailPage`)의 본문 칸(사진 칸)도 내릴 때 자리째 따라옵니다 — `mainSticky`(결정 162 · 빈틈 G17).

  - `mainSticky`는 `asideSticky`와 따로 켜고 끕니다(둘 다 켤 수 있음). 옆칸이 있는 두 열일 때만 따라오고(옆칸 320 · 256은 부모 너비 800부터 · 반반은 760부터), 한 열에서는 따라오지 않습니다.
  - 위치 · 잣대는 옆칸 따라옴과 같습니다 — 헤더 아래 `--sec`에 붙고, 본문 칸이 쓸 수 있는 높이(`--kui-screen-h` − 헤더 − 위 틈)보다 길면 따라오지 않습니다. 높이 480 아래 화면은 자바스크립트 전에도 따라오지 않습니다(WCAG C34).
  - 칸마다 따로 잽니다 — 둘 다 켜면 짧은 칸은 따라오고 긴 칸은 풀립니다(펼침 묶음이 열려 구매 칸이 길어지면 사진 칸만 따라옴).

  옮기는 법 — 사진 칸에 손으로 `sticky`를 걸던 상품 상세(`kui-allow no-hand-sticky`):

  ```tsx
  // 전
  <DetailPage asideWidth="half" asideSticky aside={buy}>
    {/* kui-allow no-hand-sticky: … */}
    <div className="@min-[760px]:sticky @min-[760px]:top-(--kui-header-h)">{gallery}</div>
  </DetailPage>
  // 뒤
  <DetailPage asideWidth="half" asideSticky mainSticky aside={buy}>
    {gallery}
  </DetailPage>
  ```

  위 틈이 0에서 `--sec`(compact 24 · regular 32 · roomy 40)로 바뀝니다 — 옆칸과 윗선이 맞습니다.

- 4e77879: 날짜 글에 차트 축용 짧은 꼴을 더했습니다(결정 162 · 빈틈 G19). 런타임 ICU 없이 셈합니다(결정 121).

  - `dateText(value, { style: "short", today? })` — 「10.12」(숫자 꼴 「2026.10.12」에서 연도만 뺀 것). `today`(기준 날)와 다른 해이면 숫자 꼴 「2025.12.29」로 냅니다. 짧은 꼴은 요일을 받지 않습니다(형으로 막음).
  - `dateRangeText(from, to, { style: "short", today })` — 툴팁 · 글 요약의 기간 「11.16 - 11.22」(하이픈). 끝마다 같은 연도 규칙을 따릅니다.
  - 차트 `Bars` · `AreaChart`의 날짜 축 `label`은 짧은 꼴, 툴팁 `range`는 `dateRangeText` · `dateText`로 만드는 것을 쓰는 법에 적었습니다(부품 API는 그대로).
  - 조립 린트 `no-hand-date`가 잡는 길 둘을 더했습니다: 패키지 날짜 글 자르기(`dateText(…).slice(5)` · `split` · `replace`) · ISO 글 조각 이어 붙임(`${iso.slice(5, 7)}.${iso.slice(8, 10)}`).
  - 하이픈 꼴 「2026-10-12」 · 24시간 「09:00」은 내지 않습니다(결정 162 G18 — 그대로).

- 4c85960: 줄 카드(그림 + 글 가로) 목록 격자 — `CardGrid orientation="horizontal"`(결정 162 · 빈틈 G21).

  - 격자가 안 카드의 방향을 쥡니다 — 안의 `ProductCard` · `LinkCard`(card)는 `orientation`을 적지 않고 격자를 따릅니다. 카드에 다르게 적으면 격자가 이기고 개발 중 경고가 납니다(한 격자에 방향 하나 — `photoRatio`와 같은 길).
  - 최소 칸 256 하나로 끝까지 채웁니다(열 수를 적지 않음 — 판정 3B) — 부모 1168에서 네 열 · 928에서 세 열 · 좁으면 한 열. 틈은 세로 카드와 같은 격자 값(줄 `max(--kui-card-p, 16)` · 열 16 · `cardVariant="inset"`이면 그 0.75).
  - `orientation="horizontal"`은 `size` · `photoRatio`를 받지 않습니다(tsc 오류 — 최소 칸이 하나이고, 가로 꼴은 격자 비율을 따르지 않음).
  - 목록 뜻(`ul` · `li`)은 그대로입니다. 손 격자(`ul.grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`)로 세우던 줄 카드는 이것으로 옮깁니다 — 조립 린트 `no-hand-grid` 안내에 같은 줄을 더했습니다.

- 188067d: 첫 화면 띠(`OverviewPage hero`)에 제목 위 짧은 분류 글 자리가 생겼습니다 — `hero.eyebrow`(결정 162 · 빈틈 G22).

  - 글만 받습니다(`eyebrow?: string` — 요소 · 알약 · 아이콘은 tsc 오류). 틀이 제목(h1) 밖 바로 위에 그리고, 페이지 제목은 핵심 문장 그대로입니다.
  - 모양은 큰 알림(`Banner`)의 표지 글과 같습니다 — `--kui-x` 흐린 색 · 제목과 사이 4. 20자 안쪽으로 씁니다.

  옮기는 법 — 설명 글 앞에 분류를 붙이던 첫 화면:

  ```tsx
  // 전
  hero={{ title: "…", text: "자리표시 — 보조 설명 문장." }}
  // 뒤
  hero={{ eyebrow: "자리표시", title: "…", text: "보조 설명 문장." }}
  ```

- 3c74e3e: 왼쪽 필터 칸과 필터 서랍 단추가 같은 잣대로 바뀝니다 — `FilterToggle` · `FilterDrawer placement="auto"`(결정 162 · 빈틈 G23).

  - 새 `FilterToggle` — 왼쪽 필터 칸(`Split layout="filter"`)이 숨는 폭(칸 상자 760 아래)에서만 보이는 서랍 단추 자리입니다. `Split filter` 상자가 칸 질의 이름 `kui-filter`를 열고 단추 자리가 그것을 잽니다 — 화면 폭이 아니라 칸 폭이라 화면 약 800–1023에서 칸과 단추가 함께 보이지 않습니다. 목록 틀의 `ListPageFilterToggle`은 같은 것으로 남습니다(같은 잣대 하나 — 옛 칸 질의 이름 `kui-list`는 걷음).
  - `FilterDrawer placement="auto"` — 화면 768 아래 아래 시트(59) · 위 오른쪽 서랍(58)을 한 벌로 고릅니다(시트는 화면을 덮는 겹침이라 화면 폭 — M3 아래 시트 ↔ 옆 시트). 서버 · 첫 그림은 아래 시트이고, 열린 채 문턱을 넘으면 닫지 않고 놓임만 바뀝니다. 화면 폭 클래스로 서랍 두 벌을 그려 하나를 감추던 것은 이것 하나로 옮깁니다.

- 39a06d1: `Split layout="aside"`의 옆칸을 시작 쪽에 둡니다 — `asideAt="start"`(결정 162 · 빈틈 G24).

  - 「좁은 그림 + 글」 꼴입니다 — 첫째 자식이 시작 칸입니다(보이는 순서 = DOM 순서). 폭은 `asideWidth` 320 · 256 그대로, 두 칸이 되는 것도 부모 800 그대로입니다(Primer PageLayout.Pane `position`).
  - 부모 800 아래에서는 시작 칸이 위로 쌓이고, 칸 폭(320 · 256) 그대로 시작선에 맞춥니다.
  - `asideAt`은 `layout="aside"`만 받습니다(tsc 오류 — `half` · `filter`). 기본은 `end`(지금과 같음).
  - 반반 `half` 안에 그림을 가운데 두거나 임의 열 폭(`grid-cols-[11rem_1fr]`)으로 세우던 자리는 이것으로 옮깁니다 — 조립 린트 `no-hand-grid` · `no-arbitrary-width` 안내에 같은 줄을 더했습니다.

- 33cdf41: 첫 화면 띠(`OverviewPage hero`) 설명 글이 한 단계 커지고 제목과 사이가 넓어집니다(결정 162 · 빈틈 G26).

  - 설명(`hero.text`)은 `--kui-s` 흐린 글입니다(촘촘 16 · 보통 18 · 넉넉 20 — GOV.UK body-l). 전에는 머리 설명 줄과 같은 `--kui-x`였습니다.
  - [표지 글 · 제목] ↔ 설명 사이는 `--kui-space-5`(24 — Primer Brand Hero)입니다. 표지 글 ↔ 제목 사이 4와 설명 ↔ 행동 줄 사이는 그대로입니다.
  - 히어로만 바뀝니다 — 머리 설명 줄과 표시 머리(`PageHead size="display"`)의 설명은 `--kui-x` 그대로입니다.
  - 앱 쪽에서 바꿀 것은 없습니다. 띠 글 칸 안에 표지 글과 제목을 묶는 칸(`.kui-hero-head`)이 하나 생겼습니다.

### Patch Changes

- 6fc8591: AdminFrame: 옆 막대 끝 사용자 메뉴 단추 · 상단바에 포커스가 가도 문서가 밀리지 않습니다(결함 F7). 틀 위 흐름 속 띠(`--kui-top-h`)가 보이는 동안 옆 막대가 그만큼 줄어 첫 화면에서 막대 끝이 화면 안에 있고, 막대 끝 · 상단바 안 포커스의 스크롤 상자를 문서 아래 · 위 여백(scroll-padding)만큼 옮깁니다. 띠가 없는 화면의 모양은 그대로이고 앱이 덧댈 것은 없습니다.
- a589559: 조립 린트의 손 꼴 규칙이 앱 컴포넌트에 넘긴 class를 보고, `hook lint`가 잴 폴더 밖 파일에 조립 검사를 돌리지 않습니다(결함 F8 · F16). 쓰는 앱에서 새로 빨강이 날 수 있습니다 — 메시지가 바꿀 부품을 가리킵니다. 정말 예외인 린트 자리는 그 줄 위에 「kui-allow 규칙: 이유」(탈출 장부 `kriedombu-ui check`).

  - 손 꼴 규칙(`no-hand-grid` · `no-hand-surface` · `no-hand-sticky` · `no-hand-meter` · `no-hand-overlap`)이 받는 요소 판정 하나를 씁니다 — 날 요소 · 바깥 패키지 요소에 더해 앱 컴포넌트(`import … from "./parts"` · 같은 파일에서 만든 컴포넌트) · HeroUI 요소에 넘긴 class도 봅니다. 앱 컴포넌트는 받은 class를 제 요소에 그대로 넘기므로 `<RowCards className={cards} />`(`const cards = "grid gap-4 md:grid-cols-2"`)도 손 격자입니다 → `CardGrid` · `Columns`. 전에는 날 요소(`no-hand-grid`) · 날 요소와 바깥 패키지(`no-hand-surface` · `no-hand-meter`)만 봐서 놓쳤습니다. kui 컴포넌트에 넘긴 class는 그대로 `no-restyle` 하나만 잡습니다.
  - class를 받는 속성은 `className` · `classNames`와 앱 컴포넌트의 `*ClassName`(`itemClassName` 등)입니다.
  - 같은 파일 상수 풀기(const · let 선언의 값 · 템플릿 글 조각 · `cn()` · `clsx()` · `twMerge()` 인자 · 조건 양쪽)는 도우미 하나로 모았고, `no-stat-panel`도 같은 도우미로 상수에 담은 제목(`const label = "등급 — 플러스"` → `<Panel title={label} />`)을 잡습니다.
  - 조립 측정기(`measure:assembly`)도 같은 받는 요소로 셉니다 — 앱 컴포넌트 · HeroUI에 붙은 표면 조합은 「1 손 표면」으로, 「1′ 덧칠한 표면」은 kui 컴포넌트에 붙은 것만(두 줄의 합은 같음).
  - `hook lint`(PostToolUse): 고친 파일이 잴 폴더(`KUI_CHECK_DIRS` · `package.json "kriedombu-ui".check` · 없으면 있는 `app` · `src` · `components` · `lib` · `hooks`) 밖이면 덮기 검사(`check`)를 돌리지 않습니다 — 시험 스크립트가 DOM을 읽는 `[data-slot=…]` 선택자를 「안쪽 부름」으로 보고 막던 것. 앱의 ESLint는 앱 설정 그대로 돕니다. 잴 폴더 풀이는 `hook stop`과 같은 함수 하나입니다.

- 9b388a0: 「주 + 보조」 두 칸(옛 2 : 1 — 대시보드 차트 + 할 일)은 `Split layout="aside"`라고 안내합니다(결정 162 · 빈틈 G20). 비율 칸(2fr 1fr)은 더하지 않습니다 — 옆칸 폭은 열거형 그대로(256 · 320 · `half`).

  - 조립 린트 `no-hand-grid` · `no-arbitrary-width`의 안내 글에 「주 + 보조(2 : 1) 칸은 Split aside(옆칸 320 · 256 — 비율 칸은 두지 않음)」를 더했습니다.
  - 쓰는 법(`/parts/grid`) · README 6절에 같은 줄을 적었습니다. 코드 바뀜은 없습니다.

- bd433c5: `CardGrid`는 좁은 폭에서 n번째부터 카드를 감추지 않습니다 — 「하지 않음」으로 적었습니다(결정 162 · 빈틈 G25).

  - 마지막 줄 빈칸은 그대로 둡니다. 감추면 그 폭의 사용자가 항목을 잃습니다(WCAG 1.4.10). 줄을 맞추려면 앱이 카드 개수(자료 — 넷 · 여섯)를 고릅니다(Shopify Dawn `products_to_show`).
  - 쓰는 법(`/parts/grid` 쓰지 말 것) · README 6절에 적었습니다. 코드 바뀜은 없습니다.

- 5938cbc: 렌더 검사가 transform을 알고, 폭이 0인 크기 봉쇄 칸을 잡습니다(빈틈 F14 · F15 — 웹 D12). 기운 표지에서 난 헛경보는 사라지고, 내용 폭 감쌈 안의 판은 새로 빨강이 날 수 있습니다 — 메시지가 고칠 것을 가리킵니다.

  - 렌더 검사(`kriedombu-ui render` · `kriedombu-ui/testing` `checkRender` · 훅 `hook stop`)는 잴 동안 쪽의 transform(`transform` · `translate` · `rotate` · `scale`)을 끄고 레이아웃 좌표로 잽니다(끝나면 인라인 스타일을 그대로 되돌림 · 옮김 효과 없음). 잘라 냄(⑩ 잘린 글 · ② 잘린 단추)은 자르는 상자의 좌표계에서 대고, 글과 자르는 상자 사이의 transform만 행렬로 다시 얹습니다 — 기운 표지(`-rotate-12` 감쌈 안 `Photo` 자리표시) 안 줄 제한 글은 잘림이 아니고, 기운 상자 안에서 정말 넘친 글 · 상자 안에서 밀려 나간 줄은 그대로 위반입니다. ⑨ 크기 0인 그림 · 알약 판별도 화면의 축 맞춘 상자가 아니라 레이아웃 크기로 잽니다.
  - ⑨ 크기 0인 칸: 보이는 크기 봉쇄 칸(`container-type`이 `inline-size` · `size` — `Panel` 등 부모 너비로 접는 컴포넌트의 뿌리)에 글이나 자식이 있는데 내용 폭(`size`면 높이도)이 1px 아래면 위반입니다. 크기 봉쇄는 제 내용으로 폭을 정하지 않아 `self-start` · `items-start` · `w-fit` 감쌈 안에서 폭이 0이 됩니다 — 감쌈을 늘이거나 `Row` · `Split`의 칸에 둡니다. 보고서에 `zeroBoxes`가 생깁니다. `Panel` 쓰는 법 · README 6절에 같은 주의를 적었습니다.

## 0.5.1

### Patch Changes

- 9e47c7a: 렌더 검사와 조립 린트가 0.5.0 그림 승인을 지나간 꼴을 잡습니다(빈틈 F9 · F13). 쓰는 앱에서 새로 빨강이 날 수 있습니다 — 메시지가 고칠 것과 바꿀 부품을 가리킵니다. 정말 예외인 린트 자리는 그 줄 위에 「kui-allow 규칙: 이유」(탈출 장부 `kriedombu-ui check`).

  - 렌더 검사(`kriedombu-ui render` · `kriedombu-ui/testing` `checkRender` · 훅 `hook stop`) ⑨ 크기 0인 그림: 보이는 그림 틀(`Photo` — `data-slot="photo"` · 사진 관리 칸 `data-photo`)의 폭이나 높이가 1px 아래면 위반입니다. 세로 flex 판 안에서 `mx-auto max-w-…`로만 감싸면 감쌈이 내용 폭(0)으로 줄고 비율만 있는 그림 틀이 0×0이 됩니다 — 감쌈에 폭을 주거나 `Row` · `Split`의 칸에 둡니다. 보고서에 `zeroPhotos`가 생깁니다.
  - 렌더 검사 ⑩ 잘린 글: 글 줄이 잘라 내는 상자(`overflow: hidden` · `clip`)에 걸쳐 일부만 보이면 위반입니다(줄의 세로 끝은 줄 높이 · 문턱 1px). 스크롤 칸 · `position: fixed` 바깥 · 화면 읽기 전용 숨김 · 말줄임(`text-overflow: ellipsis`)의 가로 접힘 · 줄 제한으로 모두 가려진 줄은 세지 않습니다. 보고서에 `clippedText`가 생깁니다.
  - `no-hand-surface`가 테두리 · 그림자 없는 손 판도 잡습니다 — 둥근 모서리 + 판 바탕(`bg-surface` · `bg-surface-secondary` · `bg-surface-tertiary` · `bg-panel` · `bg-(--panel…)` · `bg-(--surface…)` · `bg-[var(--…)]`) + 여백은 `Panel`로. `rounded-full`뿐인 바탕 · 다른 역할 바탕(채움)은 그대로입니다.
  - 새 규칙 `no-hand-meter`: 낮은 둥근 막대(`overflow-hidden` + `rounded-full` + `h-px` … `h-3`) 안 자식의 `style` 폭(식 · 100% 아닌 %) · `transform`(scaleX · translateX 식)으로 만든 진행 막대 → `Meter`(양 · 한도) · `ProgressBar`(일의 진행). 매니페스트 `Meter` · `ProgressBar`의 `replaces.hand`에 「막대」.
  - 새 규칙 `no-hand-overlap`: `absolute` + 음수 위치(`-top-N` · `-left-N` · `-right-N` · `-bottom-N` · `-inset-N` · `-start/-end-N` · `-translate-x/y-N` · `top-[-…]`)를 준 요소가 `Photo` 또는 이름이 `Photo`로 끝나는 부품을 감싸면 → 그림은 판 안(`Panel` 안 `Row` 칸)에. 가운데 맞춤 `-translate-x/y-1/2`와 그림 없는 겹침(배지)은 잡지 않습니다.

- 8a83a2b: 웹 D12 판정에서 짚인 부품 결함 셋을 고칩니다(결함 F10 · F11 · F12 — 쓰는 앱은 바꿀 것 없음).

  - `TextLink isStandalone` — 글 맞춤을 부모에게 맡깁니다. 세로 flex 칸에서 링크가 칸 폭으로 늘면 글이 가운데로 쏠리던 것을 고칩니다(F10). 가운데 둘 자리는 부모가 `text-align` · 정렬로 정합니다.
  - `Photo` `placeholder="tone"` 표지 글(`cover`) — 크기가 칸의 짧은 변을 따릅니다(cqw → cqmin). 세로 칸(2:3 · 3:4 · 1:1)은 그대로이고, 가로 칸(4:3 · 16:9)은 높이에 맞춰 줄어 제목 네 줄 · 보조 글이 칸 안에 남습니다. 짧은 변이 120px 아래(제목 12px 아래)인 썸네일은 글을 감추고 색 · 위 선만 보입니다(F11). 이름은 그대로 `alt`가 집니다.
  - `LinkCard` 제목 — 두 줄에서 말줄임합니다(`ProductCard` 이름과 같은 꼴 · F12). 링크 이름(접근 이름)은 전체 글 그대로입니다.

## 0.5.0

### Minor Changes

- 026237f: `Banner` block에 홍보 판 자료(빈틈 G6 · 결정 161). `eyebrow`(제목 위 짧은 분류 글 — `--kui-x`) · `actions`(행동 둘까지 — 앞 주 단추 · 뒤 보조 단추, `BannerAction` 그대로) · `media`(`{ src?, alt, seed?, cover? }` — 끝 칸 그림 16:9, 판 칸 641 이상에서 글 3 : 그림 2). `actions`와 `href`(판 전체 링크)는 형으로 함께 못 씀. 바탕은 부품이 고름 — 행동이 있으면 옅은 판(`--sel` · 글 `--foreground` — 주 단추가 강조색 바탕에 묻히지 않게), 없으면 지금처럼 `--action`. 판 칸 640 아래에서 그림은 한 열 — `alt=""`(장식)이면 숨기고 뜻 있는 그림은 글 위로 쌓음. 제목은 `--kui-s` → `--kui-t`(밀도 따라감 — 모양이 바뀜) · 최소 높이 없음 · 판 밖으로 걸친 그림 없음. block 판을 판 폭을 재는 칸(`.kui-banner-box` — 자리 이름 없음)이 한 겹 감쌈(`data-slot="banner"` · `id` · `data-*` · `aria-*`는 그대로 판 요소에). 새 형 `BannerMedia`.
- f8c0327: 화면 아래 고정 막대가 쓸 수 있는 화면 높이를 줄입니다 — 새 쪽 변수 `--kui-bottom-h`(결정 161 G14 · WCAG C43).

  - `--kui-bottom-h` = 화면 아래에 고정한 막대의 쉬는 높이 합(막대 + 띄움 · 화면 글쇠판 올림은 뺌). `--kui-screen-h`가 그만큼 줄고(`calc(100dvh - var(--kui-bottom-h))`) 문서 끝 여백은 `html { padding-bottom }` 한 곳에 생깁니다. 화면 높이 틀(FocusPage · 오류 쪽 · 목록 옆 상세 · 문서 틀 · 어드민 틀과 옆 막대)이 막대 옆에서 헛 스크롤되거나 아래 끝이 막대에 가리던 것이 풀립니다.
  - `StickyBar`(fixed)가 스스로 적습니다. 막대 앞의 자리 div(`data-slot="sticky-bar-space"`)는 걷었습니다. 저장 막대 꼴의 띄움도 자리에 들어갑니다.
  - 앱의 아래 고정 막대(검토 막대 등)는 `usePageVar("--kui-bottom-h", ref)` 한 줄로 적기만 합니다 — 막대가 둘이면 합으로 쌓이고 `StickyBar`는 앱 막대 위에 섭니다. 앱 CSS에서 `--kui-screen-h`를 덮거나 `body`에 아래 여백을 두던 우회는 걷습니다(두 번 셉니다).
  - `StickyBar`도 `usePageVar`와 같은 장부로 `--kui-float-h`를 적습니다(적는 길 하나 — 서로 지우지 않음). `--kui-float-h`의 뜻은 그대로(막대 윗변 · 글쇠판 올림 포함 — scroll-padding · 토스트).
  - `scroll-padding-bottom` · 아래 토스트 자리가 `--kui-bottom-h`도 봅니다.

  `PageVar`에 이름 하나를 더했습니다. 앱이 `--kui-screen-h`를 덮지 않았다면 고칠 것이 없습니다.

- 7989490: 웹 셸 틀 `SiteFrame`이 머리글 검색 · 주요 행동 · 계정 메뉴 · 머리글 위 띠 · 바닥글 여러 열 · 로고 줄을 받습니다(결정 161 · 빈틈 G1).

  - 모두 데이터로 받고 틀이 그립니다(닫힌 꼴 — 요소 자리를 열지 않습니다). 헤더 자리 순서는 로고 → 메뉴 → 검색 → 아이콘 링크 → 모드 → 주요 행동 → 계정 → 드로어 버튼으로 고정입니다.
  - `search` — `{ action, label, placeholder?, name? }`(형 `SiteFrameSearch`). 셸 너비 1024부터 헤더 안 검색 칸(256), 그 아래는 돋보기 버튼 → 위 드로어입니다. 자바스크립트 전에는 GET 폼, 붙은 뒤에는 앱 안 이동입니다. `action`은 질의 없는 경로로 줍니다.
  - `action` — `{ label, href }`(형 `SiteFrameAction`) 채운 버튼 하나. 셸 너비 640부터 헤더에 보이고, 그 아래는 메뉴 드로어의 한 줄입니다.
  - `account` — `{ name, description?, avatar?, items }`(형 `SiteFrameAccount`). 머리글자(그림이 있으면 얼굴) 32 + 이름 메뉴 버튼이고, 접근 이름은 「사용자 메뉴: 이름」입니다. `items`는 묶음 배열이고 묶음 사이에 구분선을 그립니다. 항목은 링크(`href`)나 누름(`onPress(opener)` — 로그아웃) 둘 중 하나입니다(형 `UserMenuItem` · `UserMenuGroup` — 어드민 셸 사용자 메뉴와 같은 꼴).
  - `top` — `{ label, text, shortText?, action? }`(형 `SiteFrameTop` — `Banner variant="strip"` 데이터). 붙은 헤더 밖 위라 내리면 사라집니다. 높이는 `--kui-top-h`에 적힙니다.
  - `footer.groups`(여러 열 — 열 제목 + 링크 · 형 `SiteFrameFooterGroup`) · `footer.logo`(헤더 로고를 글 줄 위에 한 번 더). 순서는 여러 열 → 로고 줄 → 글 줄 → 하단 메뉴입니다.
  - `navWideFrom: 768 | 1024`(기본 1024) — 가로 메뉴가 보이기 시작하는 셸 너비. 그 아래는 메뉴 · 모드 · 계정이 드로어로 갑니다.
  - 바뀌는 모양(넘기는 속성이 없어도): 모드 버튼은 `navWideFrom` 아래에서 헤더 아이콘 대신 드로어 줄로 갑니다. 셸은 짧은 페이지에서도 화면 높이(`--kui-screen-h` − `--kui-top-h`)를 채워 푸터가 화면 아래에 섭니다.
  - 앱이 `kui-allow no-page-skeleton`으로 손수 그리던 헤더(검색 칸 · 계정 · 주요 행동 · 드로어 덧줄)와 푸터(로고 · 여러 줄)는 `SiteFrame`의 데이터로 옮기면 됩니다. 깨지는 변경은 없습니다(새 속성은 모두 선택).

- cd31252: 상품 카드의 그림 비율을 카드 그리드 하나가 정합니다 — `CardGrid photoRatio` · `ProductCard ratio`(결정 161 · 빈틈 G10).

  - `CardGrid photoRatio?: PhotoRatio`(기본 `"1:1"`) — 안의 `ProductCard` 세로 그림 틀 비율. 비율 여섯(1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9) 가운데 하나를 그리드가 고르고 카드는 모두 따릅니다(`cardVariant`와 같은 꼴 · `ul`의 `data-photo-ratio`). 근거: Shopify Dawn 구역 설정 `image_ratio` · Carbon AspectRatio 열거형.
  - `ProductCard ratio?: PhotoRatio` — 그리드 밖 카드만 적습니다. 그리드 안에서 다르게 적으면 그리드가 이기고 개발 중 경고가 나옵니다.
  - 세로 꼴 그림 틀은 사진(`photo`) · 그림 자리(`media`) 모두 그 비율이고 카드 너비를 다 씁니다(세로로 긴 2:3 · 3:4도 — 길면 그리드 `size`로 카드 너비를 줄입니다). 넣은 그림의 제 비율(안 `Photo`의 `ratio`)이 틀과 다르면 틀이 이기고(그림이 틀을 채움) 개발 중 경고가 나옵니다. 지금까지 16:9 그림이 말없이 1:1이 되던 것이 경고로 보입니다.
  - 가로 꼴(`orientation="horizontal"`)은 그대로입니다 — 그리드 비율을 따르지 않고 `media`는 안 그림 비율 그대로입니다.
  - `photo.ratio`는 `ratio`로 옮겼습니다(@deprecated · `ratio`가 없을 때만 씀 · v0.6에서 걷음). 기본은 1:1 그대로라 비율을 적지 않은 화면은 고칠 것이 없습니다. 2:3 표지를 1:1 틀에 넣던 화면은 `CardGrid photoRatio="2:3"`(그리드 밖은 카드 `ratio="2:3"`)을 고릅니다.

- 10f32cd: 화면 새로고침 단추를 더했습니다(결정 161 · 빈틈 G11).

  - `ReloadButton` — 누르면 지금 주소(질의 · 조각 그대로)의 문서를 다시 엽니다(`window.location.reload()` — JS 묶음 · 클라이언트 상태도 새로). 동작이라 `button`이고 글 「화면 새로고침」(`copy.command.refresh`) · 테두리 꼴 · 하는 일은 고정, 크기만 `size`(`md` · `sm`)로 고릅니다. 지금 주소 링크(`<a href>` · `TextLink`)로 새로고침을 그리지 마십시오(Carbon Link 「Do not use links for actions」 · WAI-ARIA APG Button).
  - `CommandResult`에 `reload: true` — 다시 해도 소용없는 실패(모르는 거절 · 예상 밖 응답)에 결과 창이 다시 시도와 같은 자리 · 같은 크기(`sm`)로 「화면 새로고침」을 그립니다(자리 이름 `command-reload`). `retry`와 함께 둘 수 없습니다 — 형이 막습니다.
  - 앱이 `action`에 넣던 손수 만든 새로고침 링크 · 단추는 `reload: true`로 바꾸면 됩니다. `usePathname()`으로 만든 주소는 질의를 버려 다른 주소로 가므로 쓰지 마십시오.

- 38b8297: 어드민 셸 틀 `AdminFrame`이 사용자 메뉴 · 접힘 기억 · 지금 위치를 받습니다(결정 161 · 빈틈 G2).

  - `user.items` — 사용자 메뉴 항목 묶음(형 `UserMenuGroup[]` — 웹 `SiteFrame account.items`와 같은 형). 항목은 링크(`href`)나 누름(`onPress(opener)` — 로그아웃) 둘 중 하나이고, 묶음 사이에 구분선을 그립니다. 항목 글은 모두 보통 글입니다(로그아웃도 위험 색이 아님). `items`가 있으면 사이드 내비게이션 아래 사람 줄이 메뉴 버튼이 됩니다 — 얼굴 + 이름 · 보조, 접근 이름 「사용자 메뉴: 이름 보조」, 메뉴는 위로 열립니다. 접힌 막대(56)에서는 얼굴만 보이고 올리면 이름 툴팁(기다림 0)이 뜹니다. `items`가 없으면 지금처럼 사람만 그립니다.
  - `user.avatar` — 얼굴 그림 주소(없으면 머리글자). 형 `AdminFrameUser`를 내보냅니다.
  - `defaultIsRail` · `isRail` · `onRailChange` — SideNav와 같은 이름의 접힘 셋. 패키지는 쿠키를 쓰지 않습니다 — 서버 레이아웃이 쿠키를 읽어 `defaultIsRail`로 넘기면 첫 그림부터 그 폭이고, 바뀌면 `onRailChange`에서 앱이 적습니다.
  - `current` — 사이드 내비게이션의 지금 위치(href · `null`이면 없음). 안 주면 지금처럼 `NavLocation` 주소로 가장 구체적인 링크를 고릅니다.
  - 앱이 `kui-allow no-page-skeleton`으로 손수 짜던 어드민 셸(Shell · SideNavRoot · SideNav · main + 사용자 메뉴 파일)은 `AdminFrame`의 데이터로 옮기면 됩니다. 깨지는 변경은 없습니다(새 속성은 모두 선택).

- bde0e72: 페이지 틀의 행동 자리 · 머리가 메뉴 버튼 · 아이콘 · 위험 · 꺼짐 · 넘침을 자료로 받습니다(결정 161 · 빈틈 G3).

  - 행동 자료에 `icon`(컴포넌트 — `icon: Plus`). 틀이 글 앞에 16으로 그립니다. 어느 행동이든 받지만 한 줄에서 아이콘이 있는 행동과 없는 행동을 섞지 마십시오(Carbon Button — 개발 중 경고 · 렌더 검사 ⑦ 「행동 줄 아이콘 섞임」). 인쇄(`{ print: true }`) 그림은 줄을 따릅니다 — 다른 행동이 아이콘을 받으면 그림, 아무도 안 받으면 글만(인쇄는 `icon`을 받지 않습니다).
  - 보조 자리에 이름 붙은 메뉴 `MenuAction` — `{ label, menu: MenuSection[], onAction(id, opener), icon?, isDisabled?, isPending? }`. 틀이 테두리 버튼 + 글 + 꺾쇠와 `Menu`를 그립니다(역할 변경 · 상태 변경 — 하나 고르는 묶음은 `selectionMode: "single"`). 주 자리에는 못 둡니다.
  - 보조 자료에 `tone: "danger"`(테두리 + 위험 글 — 비활성화 · 삭제) · `isDisabled`(누름 · 메뉴 버튼). `PressAction.onPress`가 연 버튼을 받습니다(`(opener) => …` — 확인 창이 닫히면 포커스를 돌려줄 자리. 「더보기」로 접혔으면 그 버튼). `() => …`도 그대로 됩니다.
  - 넘침은 틀이 접습니다 — 넓은 폭은 주 하나 + 보조 둘까지 버튼, 나머지는 「더보기」(글 + 꺾쇠 · 이름 붙은 메뉴는 제 섹션 · 위험은 맨 아래 섹션). 부모 너비 480 아래는 보조를 모두 「더보기」 하나로 접고 주는 남깁니다(Polaris Page rollup). 폼 틀(`FormPage`)의 [취소][저장]은 접지 않습니다. 글은 `copy.pageHead.more`.
  - 제출(`type: "submit"`)은 주 자리만 받습니다 — 보조 자리(접히면 메뉴 항목이 됨)에 두던 제출은 tsc 오류입니다.
  - `header.badge.icon` — 상태 배지의 뜻 있는 아이콘(`StatusBadge icon` 그대로 · 초대 대기의 편지). `header.meta` · `description`은 글 그대로 받고, 긴 이메일 · 번호는 틀이 칸 안에서 끊습니다(자르지 않음) — 머리에 `Wrap`을 넣으려고 `PageHead`를 손으로 그리던 탈출은 걷으면 됩니다.
  - 앱이 `kui-allow no-page-skeleton`으로 손수 그리던 상세 머리(상태 변경 메뉴 · 삭제 · 역할 변경 · 비활성화)는 `DetailPage`의 `header` · `secondaryActions`로 옮기면 됩니다. 확인 창은 앱이 `ConfirmDialog isOpen` · `returnFocus`로 엽니다.

- f6d8090: 페이지 틀이 화면 폭 띠를 받습니다 — 첫 화면 띠 `OverviewPage hero`와 띠 머리 `header.band`(결정 161 · 빈틈 G4).

  - `OverviewPage`의 `hero`(형 `PageHero`) — `{ title: string | string[], text?, primaryAction?, secondaryAction?, media?: { src, alt } }`. 틀 맨 위에 화면 폭 띠(바탕 `accent-soft` · 위아래 64 · 최소 높이 없음)를 그리고, 띠 너비 760부터 글 60 : 그림 40으로 나란히 놓습니다. 글은 아래 본문과 같은 왼쪽 선에 서고 그림만 오른쪽 화면 끝까지 닿습니다(1584 위에서도). 760 아래는 그림을 글 아래 16:9로 화면 끝에서 끝까지 쌓습니다. 제목은 쪽의 h1이고 크기는 표시 단계(띠 1024 아래 35/40 · 위 60/60)입니다. 행동은 링크 · 누름(`HeroAction`)만 하나씩 — [주][보조] 순서입니다. `hero`와 `header`(· 머리 행동 자리)는 함께 받지 않습니다(tsc 오류).
  - `header.band: true` — 목록 · 상세 · 폼 · 개요 틀의 머리 줄(상위 링크 · 제목 · 상태 · 설명 · 번호 · 행동)을 틀 맨 위 화면 폭 띠에 얹습니다. 띠 위아래는 틀 값 `--sec`, 띠 안 머리는 본문과 같은 페이지 너비 · 같은 왼쪽 선(폼 한 열이면 같은 열)입니다. 띠 안 상위 링크는 둘레 글 색입니다. 숨은 제목(`isHidden` — 불러오는 중)이어도 띠와 상위 링크는 남습니다. 목록 옆 상세(`ListDetailPage`)는 받지 않습니다.
  - 띠 색 · 여백 · 글 : 그림 비율 · 쌓는 너비는 고르지 않습니다(형이 받지 않음).
  - 앱이 `kui-allow no-page-skeleton`(띠 안 `Container`) · `kui-allow no-arbitrary-width`(히어로 글 칸 · 그림 칸 퍼센트 너비)로 손수 그리던 전체 폭 띠 · 히어로는 `hero` · `header.band`로 옮기면 됩니다. 앱 색 변수(`--band` 등)로 칠하던 띠 바탕은 걷습니다.

- a363086: 제목(`--kui-t`)보다 큰 글 — 표시 단계 셋을 더했습니다(결정 161 · 빈틈 G5).

  - 토큰 `--kui-display-7` · `--kui-display-8` · `--kui-display-9`와 그 줄 높이 `-lh` · 자간 `-ls`(28/36 · 35/40 · 60/60 — Radix Themes 글 단계 7 · 8 · 9 그대로). 밀도와 상관없는 한 값이고 `tokens.json`의 `display` 묶음에 있습니다.
  - `PageHead size="display"` · 페이지 틀 `header.size: "display"` — 큰 제목(목록 가운데 제목 · 큰 절 제목). 컨테이너(`Container`) 폭 1024 위 35/40, 아래 28/36 · 굵기 700. 기본 `size="page"`는 그대로입니다.
  - 쓰는 곳은 닫혀 있습니다 — 히어로 제목 · 배너 표지 글 · 큰 제목뿐. 앱이 표시 단계 토큰 · 클래스를 바로 부르면 조립 린트 `no-raw-font-size`와 `kriedombu-ui check`(덮기 「사」 — 앱 CSS도)가 막습니다.

- f40369b: 상세 · 폼 틀의 옆칸이 내릴 때 자리째 따라옵니다 — `asideSticky`(결정 161 · 빈틈 G7).

  - `DetailPage asideSticky` · `FormPage asideSticky`(두 열 `layout="two"`만 — 한 열 `one`은 옆칸이 본문 다음이라 받지 않습니다. tsc 오류). 따라오는 것은 옆칸 자리 하나입니다 — 옆칸 안에 판이 여럿이어도 한 덩어리로 따라옵니다(Primer PageLayout.Pane `sticky`).
  - 두 열일 때만 따라옵니다 — 옆칸 320 · 256은 부모 너비 800부터, 반반(`asideWidth="half"` — 상품 상세 구매 칸)은 760부터. 위치는 헤더 아래 `--sec`(compact 24 · regular 32 · roomy 40)입니다. 한 열에서는 옆칸이 본문 아래에 놓이고 따라오지 않습니다.
  - 옆칸이 쓸 수 있는 높이(`--kui-screen-h` − 헤더 − 위 틈)보다 길면 따라오지 않습니다. `--kui-screen-h`는 화면 아래 고정 막대를 이미 뺀 높이라, 막대가 따라오는 옆칸의 아래(주 버튼)를 덮지 않습니다. 헤더가 얇아지거나 막대가 생기거나 화면 높이가 바뀌면 다시 잽니다. 높이 480 아래 화면은 자바스크립트 전에도 따라오지 않습니다(WCAG C34).
  - 옆칸 폭은 그대로 `256 | 320 | "half"`입니다.

  **호환되지 않는 변경** — `SummaryPanel`의 `isSticky`를 걷었습니다(따라오는 길을 틀 하나로). 쓰던 곳은 tsc 오류가 납니다. 이렇게 옮깁니다.

  ```tsx
  // 전
  <FormPage aside={<SummaryPanel title="결제 금액" isSticky>…</SummaryPanel>}>
  // 뒤
  <FormPage asideSticky aside={<SummaryPanel title="결제 금액">…</SummaryPanel>}>
  ```

  `Split`을 바로 써서 옆칸을 손으로 조립했다면 `DetailPage aside` · `asideSticky`로 옮깁니다. 앱이 옆칸에 손으로 `sticky` · `lg:sticky`를 걸던 우회(`top: calc(var(--kui-header-h) + 2rem)` 같은)는 걷습니다.

- 61adf11: 날짜 글의 꼴을 셋으로 닫고 날짜 + 시각 글을 더했습니다(결정 161 · 빈틈 G9). 런타임 ICU 없이 셈하므로 서버와 브라우저가 같은 글을 냅니다(결정 121).

  - `dateText(value, options?)` · `dateRangeText(from, to, options?)` — `options`(`DateTextOptions`)로 꼴을 고릅니다. 숫자 「2026.10.12」(기본 · 그대로) · `style: "monthDay"` 「10월 12일」 · `style: "long"` 「2026년 10월 12일」. `weekday: true`면 요일을 괄호 앞에 붙여 「10월 12일(월)」. 월일 꼴은 `today`(기준 날)를 주면 다른 해일 때만 연도를 붙여 「2027년 1월 4일」. 숫자 꼴은 요일 · 기준 날을 받지 않습니다(형으로 막음).
  - 새 함수 `dateTimeText(value, options?)` — 「2026.12.07 오전 9:05」(시각은 `timeText`와 같은 12시간). 시각이 없는 값은 날짜만.
  - 고침: 글 함수가 시각이 든 ISO(「2026-12-07T00:05:00Z」 · 「…+09:00」 · 「2026-12-07T09:05」)를 빈 글로 내던 것 — 이제 모두 받습니다. 시간대가 붙은 값은 서울 시각(+09:00)으로 바꿉니다. `timeText`도 시각이 든 날짜 값을 받습니다.
  - 요일 낱말 · 꼴 글은 문구 `ko.date.weekdays` · `monthDay` · `long` · `withWeekday`에 있습니다.

- 629db8e: 조립 린트가 「배치 · 글 부품이 있는데 손으로 같은 일을 하는」 길을 잡습니다(결정 161 ④ — 규칙 아홉 → 열넷). 쓰는 앱에서 새로 빨강이 날 수 있습니다 — 메시지가 바꿀 부품을 가리킵니다. 정말 예외인 자리는 그 줄 위에 「kui-allow 규칙: 이유」(탈출 장부 `kriedombu-ui check`).

  - `no-page-skeleton`이 날 `<h1>`을 잡습니다 — 페이지 제목은 페이지 틀의 `header.title` · `OverviewPage hero.title` · `DocumentPage bar.title`이 그립니다(보이지 않는 제목은 `header.isHidden`).
  - `no-raw-font-size`가 함수 꼴 글 크기(`text-[clamp(…)]` · `text-[calc(…)]` · `text-[length:min(…)]`) · 날 요소 `style.fontSize` · 날 줄 높이 · 자간(`leading-*` · `tracking-*` · `style.lineHeight` · `style.letterSpacing`)을 잡습니다. 글 크기 단계와 그 짝(`text-(length:--kui-t)` · `leading-(--kui-t-lh)` · `var(--kui-…)`)은 됩니다.
  - `no-arbitrary-width`가 임의 열 폭 `grid-cols-[…]`을 잡습니다 — 열은 `CardGrid` · `Columns` · `Split` · `SplitPane` · 틀의 옆칸 폭으로.
  - 새 규칙 다섯:
    - `no-hand-grid` — 날 요소의 열 수 class(`grid-cols-N`) → 카드 줄은 `CardGrid`, 칸 나눔은 `Columns` · `Split` · `SplitPane`.
    - `no-hand-sticky` — 날 요소의 `sticky` class · `style.position: "sticky"` → 옆칸은 `DetailPage` · `FormPage` `asideSticky`, 아래 막대는 `StickyBar`, 머리글은 셸 틀.
    - `no-hand-link` — 날 `<a>` · `next/link` · `AppLink`에 링크 꼴(`text-link` · `underline`) → `TextLink`.
    - `no-hand-date` — 손으로 셈한 날짜 · 시각 글(`getMonth() + 1` · `get…()` 둘 이상 이어 붙임 · 「`${m}월 ${d}일`」 · `replaceAll("-", ".")`) → `dateText` · `dateRangeText` · `dateTimeText` · `timeText`. 닫은 목록 `HAND_DATE_PATHS`(판 번호 · 개수 글 · 하이픈 공백 같은 비슷한 꼴은 걸지 않음 — `HAND_DATE_CLEAN`).
    - `no-stat-panel` — 내용 없는 `Panel`의 `title`에 값(「등급 — 플러스」 · 「12건」) → `StatTiles`(글 값 — 빈틈 G8) · `DetailList`.
  - 렌더 검사(`kriedombu-ui render` · `kriedombu-ui/testing` `checkRender`)에 ⑧ 상품 사진 비율 하나 — 한 페이지에 보이는 세로 상품 카드의 그림 틀 비율이 둘 이상이면 위반(기초 5). 보고에 `photoRatios`(비율 → 카드 수)를 더했습니다.

- 729d12f: 구역 모드가 앱 테마를 따름(빈틈 G12 · 결정 161). `themeToCss(테마, { root, extra })` — `root`(`<html>`에 맞는 겹 하나 · `:root` · `html`로 시작)를 주면 라이트 · 다크 값을 뿌리와 그 아래 구역 두 꼴로 `kriedombu.theme` 층에 내어, 프리셋 테마를 쪽마다 고르는 앱에서도 `Scope mode="dark"` · `"light"`와 거기서 연 창 · 목록 · 토스트가 그 프리셋의 값을 받음. `extra`는 역할 밖 앱 값을 모드마다 같은 블록에. 명령은 `kriedombu-ui theme --root 선택자 --extra 이름=값`. 이름 없는 기본 출력은 그대로. 이름 테마는 조상 다크 꼴에 `:not([data-theme="light"])`를 걸어 다크 쪽 안 `Scope mode="light"`가 라이트로 나옴(고침). 새 색 역할 다섯 — 반전 판 `--inverse` · `--inverse-foreground` · `--inverse-muted` · `--inverse-link` · `--inverse-focus`(라이트에서 짙고 다크에서 옅음 · 글 · 보조 글 · 링크 4.5 · 초점 3 — 굳힌 테마 · 뽑은 테마 모두). `kriedombu-ui check`가 `<html>`에만 묶인 테마 블록(색 역할을 `:root[data-theme="dark"]` · `html.dark`에만 적은 규칙)을 빨강 — 탈출 `kui-allow theme-root: 이유`.
- d71f6f3: 숫자 타일 `StatTiles`의 칸이 짧은 글 값(등급 · 상태)도 받습니다(결정 161 · 빈틈 G8).

  - `StatTile.value`가 `number | string | null`입니다. 글 값(「플러스」 · 「정상」)은 숫자와 같은 값 자리(`--kui-t` 700 · 본문색)에 그리고, 고정폭 숫자는 숫자 칸에만 겁니다(Ant Design Statistic `value: string | number`).
  - 글 값에는 단위 · 「전체의 n%」 · `formatValue`가 붙지 않습니다. 글 값 칸에 `unit`을 주면 타입 오류입니다 — 「기한 없음」 같은 꼬리 글은 `hint`로 넣습니다.
  - 긴 글 값은 낱말 사이에서 줄바꿈하고 자르지 않습니다. 빈 글은 「—」입니다. 글 값은 낱말 하나 둘로 씁니다(문장은 `DetailList`).
  - 숫자 줄 밖 `Panel` 제목에 등급을 넣던 화면은 그 칸을 숫자 줄 안 한 칸으로 옮길 수 있습니다(`{ id: "tier", label: "등급", value: "플러스", hint: "기한 없음" }`).

## 0.4.1

### Patch Changes

- 36507b3: Claude Code 훅(`hook lint` · `hook stop`)이 맥 한글 폴더 아래 앱에서도 돕니다(결정 158).

  - 프로젝트 폴더(`CLAUDE_PROJECT_DIR` · 입력 cwd)와 고친 파일 경로를 디스크 표기로 바꿔 씁니다. 맥은 한글 이름을 NFD(자모 분해)로 두는데 Claude Code는 NFC로 넘겨, `hook stop`의 next build가 React를 두 벌 실어 「reading 'useContext'」로 깨지고 `hook lint`는 표기가 섞이면 조용히 건너뛰었습니다.
  - `check` 인자 · 한 벌 검사(`copies`)의 앱 폴더도 같은 길입니다.
  - next build가 실패하면 전체 출력을 파일(임시 폴더 `kriedombu-ui/next-build-<폴더 해시>.log`)로 남기고 그 경로를 실패 줄에 적습니다.

  API는 바뀌지 않았습니다. Stop 명령에서 `CLAUDE_PROJECT_DIR`을 `process.cwd()`로 바꿔 넘기던 앱 우회는 걷을 수 있습니다(README 15절 설정 그대로).

- 90fbaa9: `hook stop`이 띄우는 빌드에 환경을 넘길 수 있습니다 — package.json `"kriedombu-ui".render.env`(결정 159 · D10 F6).

  - `next dev`가 떠 있지 않으면 훅은 `next build` → `next start`로 이 앱을 띄웁니다. `render.env`(이름 → 글)를 그 둘에 함께 넘깁니다. 예: `{ "NEXT_PUBLIC_REVIEW": "1" }`.
  - 검토 · 시험 빌드에서만 로그인을 여는 앱은 이 자리에 그 환경을 적으면, 준비 모듈(`render.setup`)이 로그인한 뒤 화면을 잽니다. 전에는 일반 빌드라 로그인하지 못해 끝낼 때마다 「재지 못함」으로 막았습니다.
  - 값이 글이 아니거나 이름이 환경 변수 꼴이 아니면 막습니다. 떠 있는 `next dev`는 그 서버 그대로 씁니다.

  API는 더하기만 했습니다.

## 0.4.0

### Minor Changes

- 7023aae: 상위 이동은 맥락마다 하나 · 제목은 늘 내용 시작선(결정 147). 페이지 틀 `header.parentLink`(`PageHead parentLink` — `{ href, label }`)가 제목 위 자기 줄에 상위 화면 링크를 그림(웹 셸 · 폭과 상관없이 같은 꼴 · 인쇄 빠짐). 어드민 셸(상단바 현재 위치)은 넘기지 않고 `SetCrumb parentHref`로 바로 위 칸 주소(온 목록의 조건)를 바꿈. 옛 `header.back` · `PageHead back`은 같은 자리에 그리고 v0.5에서 걷음. 렌더 검사(`kriedombu-ui/testing`) ⑥ 「상위 이동 둘」 — 보이는 현재 위치와 머리 상위 링크가 함께 있으면 위반. `DocumentPage` 앱 바 뒤로는 그대로.
- bb9c5db: 렌더 검사가 로그인 뒤 화면을 잽니다(D10 F4).

  - `kriedombu-ui render <주소…> --setup <모듈>` — 재기 전에 준비 모듈(앱 폴더 기준 경로)의 `export default async (page, { baseURL }) => …`를 한 번 부릅니다. 같은 브라우저 문맥이라 로그인 쿠키 · 저장소가 이어집니다.
  - `hook stop`은 package.json `"kriedombu-ui".render.setup`을 같은 길로 넘깁니다.
  - 준비 모듈이 없거나 실패하면 재지 못함으로 다룹니다(통과로 두지 않음).

  render paths에서 로그인 뒤 화면을 빼 두었던 앱은 준비 모듈을 적고 paths에 되돌릴 수 있습니다.

- bf75b2f: `StatusTabs wrap={false}` — 한 줄 꼴을 더했습니다(D10 F3).

  - 줄을 바꾸지 않고, 넘치면 칩 줄이 제 안에서 가로로 스크롤합니다. 높이가 정해진 막대(검토 막대 · 좁은 머리 줄)에 씁니다.
  - 칩 초점 테두리가 스크롤 칸에 잘리지 않게 둘레를 둡니다(자리는 줄바꿈 꼴과 같음). Tab으로 옮기면 가려진 칩이 보이는 자리로 밀립니다.
  - 기본(`wrap` 생략 · `true`)은 그대로 줄바꿈입니다.

  API는 더하기만 했습니다. 막대에서 줄지 않게 감쌌던 앱 요소(`shrink-0`)는 `wrap={false}`로 바꿀 수 있습니다.

### Patch Changes

- d9ae523: 뒤로 단추를 당기지 않습니다(결정 146 · 규칙 4.7).

  - `PageHead` 뒤로 · `DocumentPage` 위 줄 뒤로 — 화살표 잉크를 끝선에 맞추던 시작 쪽 음수 마진을 걷었습니다. 단추 상자가 줄 시작 끝선에서 시작합니다(다른 컨트롤과 같음).
  - 까닭: 판 아래 머리(상세 · 등록 화면)에서 화살표만 판 안 글줄보다 튀어나와 보였습니다. 아래가 판인지 보고 가르려면 `:has()`가 필요해(금지 — 시스템 검사 5) 모두 걷었습니다.

  API는 바뀌지 않았습니다. 잎이 덮을 것은 없습니다.

- `DocumentPage` 앱 바 뒤로를 폭과 상관없이 왼쪽 화살표 아이콘 단추 하나로 바꿨습니다(결정 156 · 판정 T9).

  - 「‹ 목록」 글 링크가 제목과 한 줄 자리를 다퉈 따로 놓인 이동 항목처럼 보였습니다. 이제 `BackButton iconOnly`(화살표 20 · 단추는 밀도 높이 32/40/48 · 제목과 사이 12/16)이고, 이름과 풍선은 상위 화면 이름(`bar.back.label`)입니다.
  - 틀 폭 480 이상에서 「화살표 + 글」로 바꾸던 두 벌과 틀 폭 질의를 걷었습니다.
  - `BackButton iconOnly`의 아이콘이 꺾쇠에서 왼쪽 화살표(`ArrowLeft` 20)로 바뀌었습니다. 글 붙은 뒤로(`PageHead parentLink`)는 꺾쇠 그대로입니다.

  API는 바뀌지 않았습니다. 시험에서 뒤로를 글로 찾던 잎은 이름(역할 link · 상위 화면 이름)으로 찾습니다.

- ae33dc5: 조립 린트 `no-hand-surface`가 테마 그림자와 ring 테두리로 만든 손 카드를 잡습니다(D10 F1).

  - `shadow-surface` · `shadow-field` · `shadow-overlay`(HeroUI 테마 그림자)와 앱이 `@theme`에 더한 그림자 이름을 그림자로 셉니다. 색 역할과 이름이 겹쳐도(`surface`) 그림자입니다(Tailwind 4가 테마 그림자를 먼저 고름). 그림자 색(`shadow-separator` · `shadow-red-500/20` · `shadow-[#000]`)과 `shadow-none`은 세지 않습니다.
  - `ring` · `ring-1` · `inset-ring`을 테두리 폭으로 셉니다. 폭 0(`ring-0` · `border-0`)은 세지 않습니다.
  - 조립 측정기 · `bin check`도 같은 판정을 씁니다. `kui-names.json`에 `shadows`를 더했습니다.

  앱에서 새로 잡히는 손 카드는 `Panel` 등 표면 부품으로 바꿉니다.

- a6e744a: 렌더 검사(`kriedombu-ui/testing` `checkRender` · `bin render` · `hook stop`)가 스크롤 칸이 잘라 낸 주 단추를 세지 않습니다(D10 F5).

  - 한 장씩 보이는 `Rail itemSize="full"` 배너처럼 칸을 모두 DOM에 두는 부품에서, 화면에 보이는 장의 주 단추만 셉니다. 엿보이는 장(일부라도 보임)은 셉니다.
  - 문서를 아래로 내려야 보이는 단추는 그대로 셉니다.

  앱의 알려진 위반 목록에 Rail 배너 때문에 넣은 줄은 걷을 수 있습니다.

- 뒤로 가기 뒤에 이동 막대가 15초 남던 결함을 고쳤습니다(결정 154).

  - 그리는 중에도 바꾸고 그리기 밖(사건 · 효과)에서도 바꾸는 부품 상태 14곳을 `useReducer` 위의 같은 꼴로 옮겼습니다: `NavProgress` · `UndoList` · `useInstantSearch` · `ComboBox` · `FilterChips` · `FilterDrawer` · `AddressFields` · `AmountInput` · 날짜 · 시각 구획 칸 · `FormDialog` · `PhotoManager`.
  - 까닭: React의 `useState`는 그리기가 중간에 버려지면 그 그리기가 남긴 값과 견줘 바깥 갱신을 「같은 값」으로 보고 삼킬 수 있습니다(React #14852 · #22445). 주소가 바뀐 바로 뒤에 뒤로 가면 막대가 지워지지 않았습니다(리눅스 firefox · webkit).

  API는 바뀌지 않았습니다. 잎이 덮을 것은 없습니다.

- `StatusTabs` 지금 것을 옅은 강조색으로 바꾸고 칩을 얇게 했습니다(결정 155 · 판정 38).

  - 지금 것: 바탕 `accent-soft` · 테두리 `accent` · 굵기 600(회색 중립을 바꿈). 고른 채 올리면 `accent-soft-hover`.
  - 칩 높이 32 → 24(37 `FilterChips`와 같음 · 밀도와 상관없음 · WCAG 2.5.8 24 이상). 통계 도구 줄의 단위 칩도 24입니다.
  - 강제 색 모드는 그대로(Highlight 2px)입니다.

  API는 바뀌지 않았습니다. 그림 비교 기준을 둔 잎은 다시 찍습니다.

## 0.3.0

### Minor Changes

- ae6ca8c: 뒤로의 자리 · 꼴을 맞춥니다(규칙 4.7 「뒤로 자리」).

  - `BackButton iconOnly` — 글을 숨기고 화살표만 그립니다. 이름(`label`)은 화면 읽기 이름과 풍선으로 남습니다(규칙 3). 앱 바 꼴 위 줄이 좁을 때 씁니다.
  - `DocumentPage` 위 줄 — 뒤로를 작은 글 링크에서 `BackButton`으로 바꿨습니다. 같은 줄 맨 앞 · 틀 폭 480 이상은 화살표 + 글, 좁으면 화살표만입니다. 화살표는 위 줄 시작 끝선에 맞습니다.
  - `PageHead` 뒤로 — 화살표를 본문 시작 끝선에 맞췄습니다(단추 안쪽 여백만큼 시작 쪽 음수 마진 · 누르는 면적 그대로).

  API는 더하기만 했습니다.

- 5ac6694: 조립 비교(D10 ⑥) 전에 찾은 패키지 결함 넷을 고칩니다.

  - 문서 코드 토막: README · 한 페이지 설명의 예시가 앱 린트(eslint-config-next + `kuiLint`)를 그대로 통과합니다 — `postcss.config.mjs`(2절) · `eslint.config.mjs`(12절)는 이름을 붙여 내보내고(익명이면 `import/no-anonymous-default-export` 경고), 7절 예시는 틀 밖 뼈대(SideNavRoot · SideNav) 대신 `NavDrawer` · `NavDrawerRow`를 보입니다. 매니페스트 토막도 next 규칙까지 거칩니다.
  - `NextNavLocation`: 질의(`useSearchParams`)를 제 Suspense 경계 안에서 읽습니다 — 황금 페이지 셸을 정적으로 미리 그리는 새 앱 레이아웃에 옮겨도 `next build`가 통과합니다(앱이 경계를 두지 않음). 질의 붙은 메뉴의 지금 표시는 붙은 뒤에 켜집니다. `BackForwardRefresh`도 제 경계를 둡니다. `useListQuery`는 훅이라 JSDoc에 경계를 적었습니다.
  - `BackForwardRefresh` · `ScrollTop`: popstate를 듣는 순서와 상관없이 뒤로 · 앞으로를 알아챕니다. 부품이 경계 안에서 늦게 붙어 Next 라우터가 먼저 들으면 React가 그 사건 안에서 새 주소를 그려, 전에는 캐시에 없던 앞으로에도 refresh를 한 번 더 불렀고(서버 받기 두 번) `ScrollTop`은 표시가 남아 다음 링크 이동이 맨 위로 가지 않았습니다.
  - `kui/no-runtime-date-format`: 런타임 ICU 날짜 · 시각 길을 닫은 목록으로 봅니다 — `Intl.DateTimeFormat` · `RelativeTimeFormat` · `DurationFormat` · `DisplayNames`(dateTimeField) · `toLocaleDateString` · `toLocaleTimeString` · Date · Temporal의 `toLocaleString`(날짜임이 보일 때만 — 숫자는 그대로) · `DateFormatter` · `useDateFormatter` · 글 없는 `DateSegment`. 앱 린트가 전에 놓치던 꼴을 새로 잡습니다(ESLint 판 규칙처럼 오류가 늘 수 있는 고침은 minor).
  - 표면 겹침 허용 짝은 목록 하나(`NESTING_ALLOWED_PAIRS` — 지금 0)를 렌더 검사(`checkRender`) · 매니페스트 `allowedIn`이 함께 읽습니다. 판 안 빈 화면은 `EmptyState variant="line"`입니다.

  API는 더하거나 고치기만 했습니다.

- a4ee7fd: 조립 검사를 쓰는 앱으로 내보냅니다(D10 ② · 결정 121).

  - `kriedombu-ui/eslint` — flat config `kuiLint`(앱 `eslint.config.mjs` 끝에 `...kuiLint`)와 플러그인 `kuiPlugin`. 규칙 여덟: `no-heroui-import`(HeroUI를 바로 부르지 않음 — 메시지에 대신 쓸 kui 이름) · `no-restyle`(kui 컴포넌트에 className · style) · `no-raw-colors`(테마 역할 밖 색) · `no-arbitrary-width`(임의 폭) · `no-raw-font-size`(날 글 크기 — PageHead · SectionHead · Prose · `--kui-t/s/b/x`) · `no-hand-surface`(손으로 만든 카드 · 칩) · `no-suppression`(억제 주석) · `no-runtime-date-format`(런타임 ICU 날짜 · 시각 글 — dateText · timeText). eslint-disable는 효과가 없고(noInlineConfig), 꼭 넘길 자리는 「kui-allow 규칙: 이유」 하나로 적습니다.
  - `kriedombu-ui/testing` — `checkRender(page, options)`: 그려진 페이지에서 표면 안 표면 0 · 주 동작(primary) 한 자리에 2개까지(열린 대화 창은 따로) · 표면 모서리 값 한 가지 · Pretendard를 불러왔고 body 첫 글꼴인가. Playwright의 Page · Frame을 그대로 받습니다.
  - `kriedombu-ui/claude-settings.json` — Claude Code 훅 샘플(편집 뒤 린트 · 끝낼 때 검사).
  - bin 명령 셋: `kriedombu-ui check [폴더…]`(컴포넌트 덮기 · 탈출 장부 · Pretendard 버전) · `kriedombu-ui render <주소…>` · `kriedombu-ui hook lint | stop`.
  - 피어 의존성에 `pretendard` 1.3.9를 더했습니다 — 앱이 글꼴 파일을 `next/font/local`로 싣습니다(README 5). 이미 적은 앱은 그대로입니다.

  API는 더하기만 했습니다.

- 01e7d44: 89 Photo에 바깥 배치 둘을 열고, 50 ProductCard 배지와 80 NavDrawer 지금 줄의 자리 · 꼴을 고칩니다(D10 ① · 패키지 빈틈 셋).

  - `Photo ratio="fill"` — 비율 없이 부모 칸(폭 · 높이)을 채웁니다. 부모에 높이가 있어야 합니다(격자 칸 · 늘인 flex 칸 · `inset-block: 0` 등 — 높이가 0이면 개발 중 경고). 앱이 비율 틀을 감싸 잘라 쓰지 않아도 됩니다.
  - `Photo radius="none"` — 칸 끝까지 닿는 그림의 모서리를 뺍니다(기본 `photo`는 지금 모양 그대로). 색 · 안쪽 여백 · 자리표시 모양은 열지 않습니다.
  - `ProductCard` — 배지를 사진 위에 겹치는 것은 세로 꼴 `photo`일 때만입니다. `media`와 가로 꼴(`orientation="horizontal"`)은 그림 밖 값 구역의 값 다음 줄에 가로로 놓습니다(그림 위 표지 제목을 가리지 않게). 배지는 지금처럼 링크 밖 · 링크의 설명이고 누름을 받지 않습니다.
  - `NavDrawer` — 지금 줄(`aria-current="page"`)을 81 `SideNav`의 지금 위치와 같은 꼴로 그립니다: 바탕 `nav-active` · 글 · 아이콘 `accent-soft-foreground` · 시작 쪽 2px `accent` 띠 · 굵은 글(앞 꼴 「옅은 칸 + 안쪽 1px 선」은 검색 칸 · 입력 칸과 같아 보였습니다).

  API는 더하기만 했습니다. 세로 `photo` 카드의 배지 · `Photo` 기본 모양은 그대로입니다.

- 6c915b9: 배치 컴포넌트를 「간격은 부모가 쥔다」로 마감합니다(D10 ③).

  - 간격 열거형 하나 `LayoutGap` — `none` 0 · `tight` 8 · `item` --kui-k · `card` --kui-card-p · `section` --kui-sec. `Stack gap`(none · tight를 더함) · `Row gap`(none · card · section을 더함) · `Columns gap`(새 prop — 없으면 kind의 값)이 같은 값을 받습니다. `StackGap`은 `LayoutGap`과 같은 타입으로 남습니다.
  - 접힘 문턱 `CollapseBelow`(480 · 560 · 640 · 760 · 800 — 화면이 아니라 부모 너비) — `Row collapseBelow`(새 prop — 좁으면 세로로 쌓고 꽉 채움 · 없으면 접지 않음) · `Columns collapseBelow`(새 prop — 없으면 kind의 640 · 560 · 760 그대로).
  - 표면 안에 놓인 판(Panel 계열) · 알림 · 빈 화면 · 오류 덩어리는 스스로 평평해집니다(테두리 · 그림자 없음 · 바탕과 여백은 그대로). 새 캐스케이드 레이어 `kriedombu.context`를 `layers.css`에 더했습니다(앱은 그대로 `kriedombu-ui/layers.css`를 맨 앞에 부르면 됩니다).
  - 컴포넌트는 바깥 여백을 내지 않습니다 — `AlertActions` · `AlertList`의 위 사이 8은 이제 `Alert`(부모)가 줍니다. `Alert` 밖에 따로 둔 경우는 위 여백이 없어집니다(배치 컴포넌트 gap으로 주세요).

  API는 더하기만 했습니다.

- f95a229: 에이전트 지식을 계약에서 만들어 패키지에 싣습니다(D10 ⑤).

  - `dist/manifest/` — 컴포넌트마다 매니페스트 `components/<이름>.json`(언제 쓰는지 · 속성 · 컴파일한 코드 토막 셋 · `layer` · `allowedIn` · `mustNotContain` · `replaces`)과 목차 `index.json`(무리 · 층 · 황금 페이지). 꼴은 Storybook 컴포넌트 매니페스트 + react-docgen 속성 꼴 + 조립 필드입니다. 계약 · 조립 필드(린트 · 렌더 검사와 같은 자료)에서 만들며 손으로 고치지 않습니다.
  - `dist/golden/<slug>.tsx` — 템플릿 10마다 황금 페이지(셸 틀은 앱 레이아웃 꼴 · 페이지 틀은 화면 한 장). 패키지 이름으로만 부르므로 앱에 그대로 옮겨 쓸 수 있습니다.
  - `dist/manifest/AGENTS.md` — 앱 루트 AGENTS.md 샘플(읽을 경로와 끝내기 전 검사 명령만). README 16절이 가리킵니다.
  - `Tooltip`: 초점으로 미뤄 둔 열기를 닫힘(초점 떠남 · Esc · 누름)이 지웁니다 — Esc로 닫은 뒤 풍선이 다시 뜨던 결함을 고쳤습니다. 뜨기 전에 누른 Esc도 열기를 지웁니다. 모양 · API는 그대로입니다.

  API는 더하기만 했습니다.

- 2538719: 페이지 틀(템플릿 층)을 더합니다(D10 ④ — 원칙 1 「배치 셋」).

  - 셸 틀 셋 `SiteFrame`(헤더 → 본문 → 푸터) · `AdminFrame`(사이드 내비게이션 → 상단바 → 본문) · `PlainFrame`(본문만). 앱 레이아웃에 하나를 둡니다. `main id="main"`은 틀이 그립니다.
  - 페이지 틀 일곱 `ListPage`(+ `ListPageFilterToggle`) · `DetailPage` · `FormPage` · `OverviewPage` · `ListDetailPage` · `DocumentPage` · `FocusPage`. 영역 이름은 틀이 닫았고 폭은 열거형만(`PageWidth` page · wide · full · 옆칸 256 · 320 · half · 폼 `layout` two · one), 행동 자리(`primaryAction` · `secondaryActions`)는 자료만 받습니다(`LinkAction` · `PressAction` · `SubmitAction` · 보조 자리의 `PrintAction`) — 틀이 kui 버튼을 그립니다. 영역 순서가 곧 랜드마크 · Tab 순서입니다. 불러오는 중은 `loading`, 머리 아래 알림은 `notice`.
  - 폭 토큰 넷 `--kui-focus-max` 400 · `--kui-phone-max` 480 · `--kui-column-max` 560 · `--kui-panel-w` 400(tokens.json에도).
  - 조립 린트 `no-page-skeleton`(`kriedombu-ui/eslint` 규칙 아홉째) — 틀 밖에서 `main` · `Shell` · `StickyHeader` · `SideNav.Root`(`SideNavRoot`) · `Container` · `PageHead`를 그리면 쓸 틀 이름과 템플릿 선택 안내를 메시지로 알립니다. 앱이 이 부품으로 페이지 뼈대를 직접 그렸다면 린트가 빨강이 됩니다 — 틀로 옮기거나 그 자리에 「kui-allow no-page-skeleton: 이유」를 적습니다.
  - 템플릿 선택 안내 — README 「템플릿 선택」 표와 데모 앱 `/guide` 5절(황금 페이지 링크).

  부품 API는 더하기만 했습니다. 린트 규칙 하나가 늘어 기존 앱이 빨강이 될 수 있습니다(위 넷째 줄).

- 21ec826: `kriedombu-ui hook stop`이 그린 쪽을 이 앱의 서버에서만 잽니다 — 떠 있는 이 앱의 `next dev`(`.next/dev/lock`)를 쓰고, 없으면 `next build` 뒤 빈 포트에 `next start`를 띄워 재고 끕니다. 빌드가 실패하면 끝내지 못합니다. `render.baseURL`은 더 쓰지 않습니다(그 주소에 떠 있는 서버가 이 앱인지 알 수 없음). 재지 못한 render는 한 번 막고, `stop_hook_active`면 막지 않습니다.

### Patch Changes

- `Tooltip` — 키보드 초점으로 연 툴팁이 연 뒤에 온 스크롤로 닫히면, 초점이 그대로이고 단추가 화면 안이면 스크롤이 지난 뒤 단추 옆에 다시 엽니다(UC-63-06 「닫혀 버리지 않음」). 전에는 초점이 건 스크롤이 두 그림 틀 안에 끝난다고 보고 열어, 느린 기기에서 스크롤이 늦게 오면 닫힌 채 남았습니다. 마우스로 연 툴팁 · 단추를 화면 밖으로 굴린 경우는 전처럼 닫힙니다.
- 8427be9: 뒤로 · 앞으로 가기 뒤에 남던 표시 둘을 고칩니다 — 둘 다 「주소가 바뀐 그림」이 와야 지우던 표시라, 그 그림이 오지 않는 뒤로 가기에서 남았습니다.

  - `NavProgress`: 링크를 누른 뒤 주소가 바뀌고, 그 그림이 그려지기 전에 뒤로 가면(느린 기계 · 웹킷은 둘이 한 번에 그려짐) 이동 막대가 15초 돌았습니다. 뒤로 · 앞으로 가기(popstate)가 오면 누른 이동을 지웁니다
  - `ScrollTop`: 경로가 바뀌지 않는 뒤로 가기(해시 뒤로 등) 뒤에 다음 링크 이동이 맨 위로 가지 않았습니다. 뒤로 · 앞으로 표시는 그 뒤로 가기가 닿은 경로와 그린 경로가 같을 때만 씁니다

  보이는 꼴과 API는 그대로입니다.

- 6c24ebf: 시험한 Next를 16.5.0으로 올립니다 — 피어 `next`(선택 · `kriedombu-ui/next`만 씀)를 `16.4.5` → `16.5.0`으로 바꿨습니다. 12월 15일 보안 패치가 16.5.x 줄에만 들어갑니다.

  부품 · API · 토큰은 바뀌지 않았습니다. `kriedombu-ui/next`(NextRouter · BackForwardRefresh 등)를 쓰는 앱은 Next를 16.5.0으로 함께 올립니다. 설치 줄(README · `/guide`)의 `next@` 판도 같이 바꿨습니다.

- d55623c: 크기를 재는 부품이 크기 감시(ResizeObserver) 알림을 받은 그 자리가 아니라 다음 그림에서 다시 잽니다. 느린 리눅스 웹킷에서 창을 열 때 「ResizeObserver loop completed with undelivered notifications」 오류가 나던 것을 막습니다.

  - 대상: `ButtonGroup`(쌓기) · `SummaryPanel` · `Disclosure`(좁은 폭 접기) · `LinkCard` · `TextLink` · `Truncate`(잘림 풍선) · `SplitPane` · `Rail` · 차트 폭 · 선택 칸 잘림 · `useWidth` · 쪽 변수(`--kui-header-h` · `--kui-float-h` · `--kui-top-h`) · `StickyBar` · 창 본문 스크롤 표시 · 서랍(폭이 넓어지면 닫힘)
  - 크기가 바뀐 뒤 한 그림(약 16ms) 늦게 따라갑니다. 보이는 꼴과 API는 그대로입니다

- 1460ae6: TimeField의 오전/오후 구획 글을 시스템 문구로 그립니다 — 지금까지는 react-aria가 브라우저의 `Intl`로 만든 글을 그대로 그려, 오전/오후를 「AM · PM」으로 내는 브라우저 빌드(리눅스 웹킷 한 기계에서 확인)에서는 서버 HTML(「오후」)과 첫 그림(「PM」)이 갈려 React 붙이기 오류(#418)가 나고 값이 12시간 어긋났습니다.

  - 오전/오후 구획의 글 · 읽는 글(aria-valuetext)과 시 구획의 읽는 글(「오후 2시」 · 「14시」)을 `copy.time`(`am` · `pm` · 새 `hourUnit`)으로 만듭니다
  - 오전/오후 구획에 친 글자(「오」 — 한글 입력기 조합 포함)를 시스템 글과 먼저 맞춥니다 — 브라우저 글과 상관없이 같은 동작입니다

  보이는 꼴과 API는 그대로입니다. 문구를 덮어 쓰는 앱(`CopyProvider`)은 `time.hourUnit`을 함께 줄 수 있습니다.

  린트 규칙 `kui/no-runtime-date-format`이 글 없이 닫힌 `<DateSegment />`도 잡습니다 — react-aria의 런타임 `Intl` 글을 그대로 그리는 꼴입니다.

## 0.2.1

### Patch Changes

- 680409e: 서버와 브라우저의 ICU 판이 달라도 17 DateField · 26 TimeField · DateRange의 첫 그림이 깨지지 않습니다.

  - 구획 사이 글을 런타임 ICU에 맡기지 않습니다 — 날짜는 점 하나(`2026.11.25`), 시각은 `오전 9:05`. CLDR 49(ICU 79 — Homebrew Node 26 등)가 한국어 숫자 날짜를 `2026/11/25`로 바꿔, 서버 HTML과 브라우저(CLDR 48)의 첫 그림이 갈려 React #418이 나던 결함을 고쳤습니다. 겉모양은 그대로입니다.
  - `timeText`도 ICU 없이 같은 글(`오전 9:05`)을 만듭니다.
  - 테스트한 Node를 26.13.1로 올렸습니다(engines `>=26.13.1 <27`). Node 24는 이 판부터 테스트하지 않습니다 — pnpm은 버전이 다르면 경고만 냅니다.

## 0.2.0

### Minor Changes

- 66d9da1: 89 Photo에 비율 넷과 자리표시 둘을, 49 LinkCard · 50 ProductCard에 그림 자리 · 위 글 · 설명 · 가로 variant를 더합니다(D9 · 결정 115).

  - `Photo` · `AspectRatio` · `Gallery`의 `ratio`에 `2:3` · `3:4` · `4:3` · `16:9`를 더합니다(상품 사진은 지금처럼 `1:1` · `4:5`).
  - `Photo placeholder="tone"` — 사진이 없거나 받지 못하면 시드 색 칸을 그립니다. `seed`(같은 시드는 늘 같은 색 — 없으면 `cover.title` → `alt`)로 색 여섯 가운데 하나를 고르고, `cover={{ title, sub }}`로 표지 글을 얹습니다. 색은 테마 역할 `--placeholder-1` … `--placeholder-6` · `--placeholder-n-foreground`(프리셋 테마 · `createTheme`으로 생성한 테마 모두 같은 값 · 라이트 · 다크)입니다.
  - `Photo placeholder="stripes"` — 줄무늬 이미지 자리입니다(`fallbackText`는 가운데). 기본 `placeholder="icon"`은 지금 모양 그대로입니다.
  - `LinkCard`(card) — `media`(그림 자리 · 세로는 카드 위 끝까지) · `eyebrow`(제목 위 짧은 글) · `orientation="horizontal"`(그림 96 왼쪽 · 글 오른쪽).
  - `ProductCard` — `photo` 대신 `media`(아무 그림 — 둘 가운데 하나 · 세로는 1:1 틀을 채움) · `eyebrow` · `description`(두 줄) · `orientation="horizontal"`(그림 열 96 · 글 열 — 위는 링크 글, 아래는 값 · 버튼 · 두 variant 모두 안쪽 여백 둘레).

  기존 값과 기본 모양은 그대로입니다.

- 4a70e52: 91 Rail에 항목 너비 고르기와 앞뒤 화살표를, 58 Drawer에 위에서 여는 자리를 더합니다(D9 · 결정 115).

  - `Rail itemSize="sm | md | lg | full"` — 항목 너비 160(기본 · 지금과 같음) · 200 · 240, `full`은 한 항목이 리스트 너비 전체인 배너(항목 사이 0 · 한 번에 한 항목씩 멈춤 · 점 수 = 항목 수)입니다.
  - `Rail controls="sides"` — 이전 · 다음 버튼을 리스트 양 끝 위에 겹쳐 둡니다(90 Gallery 화살표와 같은 모양). 끝에 닿은 쪽은 감추고, 키보드 포커스가 닿으면 보입니다. Tab 순서는 이전 → 다음 → 리스트입니다.
  - `Drawer placement="top"` — 헤더에서 내려오는 검색 드로어입니다. 너비 100% · 높이는 내용만큼(85dvh까지) · 아래 radius만 둥글게 합니다. 안에 `autoFocus` 입력 칸이 있으면 그 칸이 처음 포커스를 받습니다. `size`는 쓰지 않습니다.

  기존 값과 기본 모양은 그대로입니다.

## 0.1.1

### Patch Changes

- d2a621d: D8 역반영 뒤에 찾은 결함을 고칩니다.

  - 호출하는 쪽이 넘긴 `data-slot`이 컴포넌트 자체 이름보다 앞섭니다 — 66 CommandResult의 다시 시도 버튼이 `command-retry`, 56 ConfirmDialog의 이름 입력 칸이 `confirm-type`으로 남습니다(전에는 `retry-button` · `field`로 덮였습니다). 모든 컴포넌트가 같은 방식입니다.
  - 29 RadioGroup · 28 Checkbox · 34 Switch의 보기 행 전체가 누르는 영역입니다(전에는 글 너비만). 겉모양은 그대로입니다.
  - 80 StickyHeader가 얇아지거나 되돌아와도 scrollY가 그대로입니다(전에는 브라우저 스크롤 고정이 16쯤 당겼습니다). 겉모양은 그대로입니다.
  - `LeaveGuard`의 `navigate`가 선택 props가 됩니다 — NextRouter 안이면 넘기지 않고 루트 레이아웃에 `<LeaveGuard />` 하나를 둡니다. README 5절 · `/guide`에 루트에 한 번 두는 컴포넌트(Toaster · LeaveGuard · NavProgress)를 적었고, 다이얼로그 없이 `useLeaveGuard`를 쓰면 개발 때 콘솔에 알립니다.
  - 103 `BackForwardRefresh`가 뒤로 · 앞으로 이동 뒤 할 일을 하는 동안(0.6초 창 · 호출한 새로고침이 렌더될 때까지) `<html data-kui-back-refresh>`를 켜고 끝나면 지웁니다(화면에는 보이지 않습니다). 메인 스레드가 밀린 때 해시 링크를 누르면 서버에서 다시 받으며 해시가 지워지던 결함도 고쳤습니다(D8 후속 테스트가 찾음).
  - README의 설명 글을 업계 용어로 바꿨습니다(시드 색 · 프리셋 테마 · 루트 레이아웃 · 캐스케이드 레이어 · 피어 의존성 · 버전 올리기 등 — 결정 112). 코드 예 · 이름 · 동작은 그대로입니다.

## 0.1.0

### Minor Changes

- 첫 판. 웹 · 앱이 같이 쓰는 부품 125쪽(138 판정 · 원자 · 분자 · 유기체 · 템플릿 · 페이지) · 토큰(DTCG) · 테마 둘(대런 웹 · 대런 어드민) · 진입점 `kriedombu-ui` · `/next` · `/app` · `/app/next` · `/theme` · 명령 `kriedombu-ui copies` · `theme`. D1-D6(정리 · W2 판정 · 그림 비교 기준 · 문서 · 독립 검토 · 설치 시험)을 마친 판.
