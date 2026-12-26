# Changelog

버전 번호는 메이저.마이너.패치를 따릅니다. 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있고, 그런 변경은 늘 「⚠️ Breaking changes」에 옮기는 법과 함께 적습니다.

## [0.14.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.14.0) — 2026-12-26

쓰는 앱 요청으로 속성 여러 가지를 더하고 겹침(`Popover` · `Tooltip`) 동작을 고쳤습니다. 내보내는 이름 · 속성은 더해지기만 했고, 지우거나 이름을 바꾼 것은 없습니다. 모양 · 기본값이 바뀌는 곳은 아래 「Changes」입니다.

출시 2026-12-26 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Changes

- **촘촘 밀도 `Alert` 아이콘 위치**: 아이콘 영역 높이를 제목 한 줄 높이로 맞췄습니다. 촘촘 밀도에서 아이콘이 제목 줄보다 2px 아래에 놓이던 것이 제목 줄 가운데에 놓입니다(보통 · 넉넉은 그대로).
- **`ListDetailPage` 목록 칸의 `DataTable` 최소 너비**: 목록 칸 안은 `minWidth`를 주지 않으면 0(칸을 따름)입니다. 다른 자리는 760 그대로이고, 앱이 주면 그 값이 이깁니다. 목록 칸에서 가로 스크롤을 기대한 앱은 `minWidth`를 주십시오.
- **`BottomSheet` 너비**: 넓은 화면에서 최대 640(`--kui-sheet-wide`)으로 가운데에 놓입니다(좁은 화면 `FilterDrawer`의 bottom sheet도 같음). 화면이 그보다 좁으면 지금처럼 꽉 찹니다.
- **`Popover` 칸 위치**: 칸이 문서 scroll-padding의 밴드(머리줄 · 하단 바 높이 중 큰 것) 밖에 놓입니다. 좁은 화면에서 머리줄 바로 아래에 있던 카드는 밴드만큼 아래에서 시작합니다. 연 버튼과의 사이(8)는 그대로입니다.

### Features

- **`FormDialog`의 `size`**(`"default"` · `"wide"`): 그림이나 움직이는 예시를 보이는 안내는 800(고정 토큰 `--kui-dialog-wide`)까지 넓힙니다. 좁은 화면은 화면 너비까지입니다.
- **비율 `16:10`**: `Photo` · `AspectRatio` · `CardGrid` · `ProductCard` · `Gallery`에 화면 · 녹화 비율을 더했습니다.
- **`ConfirmDialog`의 `disabledReason`**: `isConfirmDisabled`와 함께 주면 확인 버튼 아래 잠근 이유를 보이는 텍스트로 보입니다. 버튼은 흐린 채 포커스를 받고 이유와 함께 읽히며, 누르거나 Enter를 쳐도 확인하지 않습니다.
- **`DataTable` 열의 `hideBelow` `480` 단계**(`480 | 640 | 800 | 1024`): 목록 칸처럼 데스크톱의 좁은 칸에서 덜 중요한 열을 뺍니다.
- **`Meter`의 `size`**(`"md" | "sm"` — `sm`은 바 4) **와 `layout`**(`"stack" | "inline"` — 이름 왼쪽 · 바 · 값 오른쪽 한 줄): 표 셀 안은 `size="sm" layout="inline"`으로 행 높이를 늘리지 않고, 텍스트 크기는 셀을 따릅니다.
- **`Columns`의 `align`**(`"start"` 기본 · `"stretch"`): `stretch`는 칸이 한 줄 높이로 늘고 칸의 패널이 그 높이를 채워 같은 줄 카드 높이가 맞습니다.
- **`BulletList` `mark="disc"` · `ListRow`의 `marker`**(`"check"` · `"disc"`): 이름 앞 표시 점입니다. 장식이라 읽지 않으니 뜻(읽음 · 안 읽음)은 텍스트로 적습니다.
- **`ListRow`의 `chevron`**: `href` 줄 끝 화살표(장식)입니다. 좁은 너비에서 `meta`가 다음 줄로 내려가도 줄 끝에 남고, `dir="rtl"` 안에서는 뒤집힙니다.
- **페이지 템플릿 헤더 데이터의 `id` · `data-*` · `aria-*`**: 일곱 템플릿의 `header`(`DocumentPage`는 `bar`)가 받아 헤더 루트에 그대로 붙입니다. 앱이 `[data-slot="page-head"]` 같은 안쪽 이름을 찾지 않아도 됩니다.
- **선택 피어 `@types/react` `^19`**: pnpm 모노레포에서 패키지의 형 파일이 다른 `@types/react`를 읽어 설치 순서마다 형 오류가 나던 것을 막습니다. TypeScript 앱은 `pnpm add -D @types/react@^19`(이미 19 줄이면 그대로)입니다.

### Fixes

- **`Popover`(`isNonModal`) 바깥 누름**: React Aria `useInteractOutside`와 같은 규칙입니다. 맨 위 층(`data-react-aria-top-layer` — 알림 영역 · 앱이 카드 위에 띄운 층) 안 누름과 가운데 · 오른쪽 버튼 누름은 바깥으로 세지 않습니다. 카드 안 Select 목록처럼 위에 연 겹침이 있으면 바깥 누름은 맨 위 겹침만 닫습니다.
- **좁은 화면 `Popover` 안 컨트롤**: 카드가 머리줄 밴드에 겹쳐 놓여 안 Switch를 누를 때 브라우저가 창을 굴려 카드가 닫히던 것을 고쳤습니다.
- **`Tooltip`과 모달**: 툴팁이 열린 채 단축키나 프로그램으로 `Drawer` · `Dialog`를 열면 툴팁이 모달 위에 남아 첫 Esc를 가로채던 것을 고쳤습니다. 연 요소가 모달 밖이 되면 툴팁은 곧바로 닫히고 첫 Esc에 모달이 닫힙니다.
- **오른쪽에서 왼쪽 `Stepper` 막대**: `dir="rtl"` 안에서 단계 막대가 오른쪽에서 차오릅니다(앞은 `lang`이 아랍어 · 히브리어일 때만).

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.13.0...v0.14.0

## [0.13.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.13.0) — 2026-12-22

쓰는 앱 요청으로 새 컴포넌트 둘(`BottomNav` · `RowItem`), 큰 표 창 그리기(`DataTable` `virtualize`)와 속성 여러 가지를 더했습니다. 내보내는 이름 · 속성은 더해지기만 했고, 지우거나 이름을 바꾼 것은 없습니다. 모양 · 기본값이 바뀌는 곳은 아래 「Changes」입니다.

출시 2026-12-22 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Changes

- **`ListDetailPage` 상세 칸 안쪽 여백**: 기본이 `detail.variant="inset"`(안쪽 여백 `--kui-card-p`)입니다. 지금까지 상세 칸은 여백이 없었습니다 — 상세 안에 여백을 직접 둔 앱은 `detail={{ variant: "flush" }}`를 주십시오.
- **`ValueCompare` 좁은 칸**: 기본 `narrow="list"`는 부모 480 아래에서 항목마다 이름 · 두 값 · 같음/다름 글 목록입니다(드로어 패널 안에서 가로로 넘치던 것). 지금처럼 늘 표로 두려면 `narrow="scroll"`입니다.
- **닫기 × 크기**: 다이얼로그 · 드로어 · bottom sheet의 ×가 밀도를 따라 `--kui-c-h-sm`(촘촘 28 · 보통 32 · 넉넉 40)입니다. 촘촘 밀도의 모양은 같습니다.
- **`FormDialog` 닫기 × 이름**: 「{제목} 닫기」입니다(제목이 글일 때 · 앞은 「창 닫기」). 이름으로 ×를 찾는 앱 테스트는 바꾸거나 `closeLabel`로 정합니다. `cancel`에 「닫기」를 주면 개발 모드에서 경고합니다 — 보내지 않고 닫는 버튼은 「취소」입니다.

### Features

- **`BottomNav`**: 휴대폰 화면 아래에 붙는 내비게이션 바입니다. 항목 셋에서 다섯(아이콘 + 이름 · 아이콘 위 수), 지금 위치는 필 + 굵은 글, `nav` 랜드마크 + 링크 + `aria-current="page"`(탭 역할 아님), 안전 영역 아래 여백. `SiteFrame`의 `bottomNav` 칸으로 쓰고 `navWideFrom` 아래에서만 보입니다. 막대 높이만큼 문서 끝 여백이 늘어 마지막 내용이 가리지 않습니다.
- **`DataTable`의 `virtualize`**(`true` · `{ overscan }`): 보이는 행과 앞뒤 여유 행(기본 10)만 그립니다. 행은 그대로 표의 행이고 `aria-rowcount` · `aria-rowindex`를 달며, 화살표 · Page Up/Down · Home/End가 그리지 않은 행으로 넘어가며 스크롤합니다. 서버 첫 렌더와 인쇄는 모든 행을 그립니다. 스크린 리더 읽기 모드와 브라우저 찾기는 그린 행만 보므로 기본은 꺼짐이고 큰 표(수백 행 이상)에서만 씁니다. 1,000행을 100ms마다 갱신할 때 가장 긴 작업의 가운데값이 920ms에서 55ms로 줄었습니다(크로미엄).
- **`DataTable` 열의 `hideBelow`**(`640` · `800` · `1024`): 표의 부모 너비가 그 값 아래면 덜 중요한 열을 표에서 뺍니다. 행 머리 열 · 고정 열에는 쓸 수 없습니다.
- **`DataTable`의 `loadingLabel`**: 불러오는 동안 표 · 리스트의 이름과 읽는 상태 글을 앱 글로 바꿉니다.
- **`ListDetailPage`의 `primaryAction` · `secondaryActions` · `notice`**: 다른 페이지 템플릿과 같은 이름의 머리 액션과 머리 아래 얼럿입니다. 얼럿은 좁은 너비에서 상세만 보여도 남습니다.
- **`PlainFrame`의 `footer`**(`children` · `strip`): 고정 크기 화면의 바닥 줄과 데모 밴드입니다. 짧은 화면에서도 화면 아래 끝에 섭니다.
- **`FormDialog`의 `description` · `isSubmitDisabled` · `disabledReason` · `closeLabel`**: 제목 아래 설명(`aria-describedby`), 보내기 잠금(누름 · Enter 모두 보내지 않음 · 이유를 주면 버튼 아래 보이는 글 + 흐린 채 포커스), × 이름.
- **`Drawer`의 `size="wide"`**: 너비 640px(좁은 화면은 85%까지). 드로어 너비 고정 토큰 `--kui-sheet-menu` · `--kui-sheet-panel` · `--kui-sheet-panel-up` · `--kui-sheet-wide`와 손잡이 토큰 `--kui-sheet-handle-w` · `--kui-sheet-handle-h`(값은 그대로)를 더했습니다.
- **`Drawer` · `BottomSheet`의 `returnFocus`**: 닫힌 뒤 연 요소가 사라졌으면 앱이 정한 위치로 포커스가 돌아갑니다(`ConfirmDialog` · `FormDialog`와 같은 이름).
- **`StatusBadge`의 `size`**: `md`(기본) · `lg`(본문 글 크기) · `xl`(멀리서 읽는 상태 밴드 — 글 28 굵게). `StatusLine`도 `size`를 넘깁니다.
- **`RowItem`**: `Row` 한 칸의 너비 — `auto`(기본) · `content`(줄지 않음) · `fill`(남는 자리를 채우고 줄바꿈).
- **`Switch`를 `aria-label`만으로**: 표 셀 안처럼 보이는 글 없이 쓸 수 있습니다(글 칸을 그리지 않음 · 터치 영역 24 이상). 글과 `aria-label` 가운데 하나는 있어야 합니다(형 · 개발 때 던짐).
- **`Skeleton`의 `height`**: 네모(`shape="box"`)의 높이입니다.
- **`FocusPage`의 `bottom`**: 패널 밖 아래 앱 노드(가입 링크 · 도움말). `top`과 짝입니다.

### Fixes

- **`DataTable` 선택 표의 정렬**: 여러 행 선택 표에서 열 머리를 눌러도 정렬되지 않던 것을 고쳤습니다.
- **`ListDetailPage` 보조 액션 접기**: 셸 안에서도 부모 480 아래 보조 액션이 「더보기」 하나로 접힙니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.12.1...v0.13.0

## [0.12.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.12.1) — 2026-12-21

`CardGrid`의 접근성 결함 하나를 고쳤습니다. 내보내는 이름 · 속성 · 타입 · 화면 문구는 바뀌지 않았고, 쓰는 쪽 코드는 바꿀 것이 없습니다.

출시 2026-12-21 · 패치 버전(고침)

### Fixes

- **`CardGrid`의 이름**: `aria-label` · `aria-labelledby`를 카드 목록(`ul`)에 답니다. 앞에서는 역할 없는 바깥 `div`에 붙어 스크린 리더가 이름을 읽지 않았고, axe가 aria-prohibited-attr로 짚었습니다. 이름 있는 목록(「추천 상품」 목록, 항목 n개)으로 읽힙니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.12.0...v0.12.1

## [0.12.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.12.0) — 2026-12-20

쓰는 앱의 axe와 비텍스트 대비 검사가 짚은 결함을 고치고, 대화 컴포넌트 `Conversation`과 속성 몇 가지를 더했습니다. 내보내는 이름 · 속성은 더해지기만 했고, 지우거나 이름을 바꾼 것은 없습니다. 모양이 바뀌는 곳은 아래 「Changes」입니다.

출시 2026-12-20 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Changes

- **`Switch` 꺼진 트랙**: `field-border` 색입니다. 트랙과 페이지 바탕, 흰 손잡이와 트랙이 모두 3:1 이상입니다(WCAG 1.4.11 — 앞에서는 1.1:1). 테마 생성기가 이 두 쌍을 검사합니다.
- **`Tabs` 상자의 고른 칸**: 둘레에 1px `muted` 선을 그립니다. 칸 바탕만으로는 목록 바탕과 1.1:1이었습니다. 테마 생성기가 `muted`/`default` 3:1을 검사합니다.
- **`ProgressBar` · `Meter` 채움**: `accent`입니다. 다크의 `action`은 트랙과 1.3:1이었습니다. 라이트 값은 같습니다.
- **대화상자 · 드로어 안 패널**: `FormDialog` · `Drawer` · `ConfirmDialog` · `BottomSheet` 안의 `Panel` · `EmptyState` · `ErrorState`는 선과 바탕을 떼어 창의 한 구역이 됩니다. `Alert`은 상태 색 바탕을 그대로 둡니다. 렌더 검사(`checkRender`)는 창 안 `Panel`을 「서피스 안 서피스」로 세고, 창 안 `Alert` · `ErrorSummary`는 허용합니다.

### Features

- **`Conversation` · `ConversationMessage`**: 질문 · 답 버블 목록입니다(`role="log"`). `align="end"`는 내 말(끝 쪽) · `align="start"`는 상대 말(시작 쪽), 버블 최대 너비 80%, 보낸 이(`author`)는 말 앞에 숨은 글로 읽힙니다(`isAuthorVisible`이면 버블 위에 보임). `isPending`은 점 표시와 글 · `aria-busy`입니다. 서버 컴포넌트에서는 `ConversationMessage` 이름으로 import합니다.
- **`SideNav` 항목의 `description` · `isDisabled`**: 이름 아래 보조 글 한 줄(설명으로 읽힘 · 접히면 숨은 설명)과 흐린 항목(이동하지 않음 · 포커스는 받아 이유를 읽힘)입니다.
- **`DataTable`의 `listBelow`**: `400`(기본) · `640` · `800` — `narrow="list"`가 리스트로 바뀌는 부모 너비입니다. 열이 많은 표에 씁니다.
- **`ErrorState`의 `variant="card"`**: `EmptyState` card와 같은 `Panel` 서피스입니다. `block`은 그대로 바탕을 칠하지 않습니다(놓인 서피스를 따름).

### Fixes

- **이름 = 보이는 글**: 사람 버튼(`AdminFrame` · `SiteFrame` 사람 메뉴) · `ProductCard` 링크 · `FileButton`의 접근 가능한 이름이 보이는 글로 시작합니다. `Avatar` 첫 글자는 CSS 생성 글입니다(WCAG 2.5.3).
- **랜드마크 밖 글 없음**: `SideNav` 로고 행은 `nav` 안, `Banner`는 이름 붙은 `region`, 열린 `Tooltip` 칸은 `aria-hidden`(글은 설명으로 읽힘)입니다(axe region).
- **`Popover`**: 바깥 칸에 역할 없는 이름이 붙지 않습니다(`DateRangePicker` · `FilterPick`도 — axe aria-prohibited-attr). 내용이 칸 높이를 넘으면 제목은 남고 몸통만 스크롤하며, 넘칠 때만 몸통이 Tab을 받습니다.
- **`ListDetailPage` 좁은 너비**: 부모 800 아래에서 상세를 보일 때 헤더를 숨은 글로 남겨 `h1`이 읽힙니다(axe page-has-heading-one). 헤더 안 조작은 Tab에 서지 않습니다.
- **불러오는 중**: 페이지 템플릿 `loading`의 본문은 `inert`입니다(axe aria-hidden-focus). `DataTable` 뼈대 줄은 `aria-hidden` + `inert`입니다(axe empty-table-header).
- **인쇄**: `[data-slot="page-actions"]`도 숨깁니다(헤더 액션 줄의 `data-print-hide`와 함께).

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.11.0...v0.12.0

## [0.11.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.11.0) — 2026-12-19

`EmptyState`에 패널과 같은 서피스로 그리는 선택지를 더했습니다. 속성 값이 더해지기만 했고, 지우거나 이름을 바꾼 것은 없습니다. 기본값 `box`와 `line`의 모양은 바뀌지 않았습니다.

출시 2026-12-19 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Features

- **`EmptyState`의 `variant="card"`**: 바탕 · 테두리 · radius · 안쪽 여백이 `Panel`과 같은 서피스(바탕 `surface` · 1px 실선 `separator` · `--kui-card-r` · `--kui-card-p`)입니다. 패널이 늘어선 페이지에서 페이지 전체의 빈 상태가 「채워질 칸」으로 보이고, 패널과 나란히 두면 글 시작선이 같습니다. 글 크기와 사이 간격은 `box`와 같고, 강제 색상에서도 둘레 선이 보입니다. 다른 서피스(패널 · 얼럿 · 표 칸) 안에서는 `box`처럼 테두리 · 바탕을 떼고, 렌더 검사(`checkRender`)는 겹침을 그대로 「서피스 안 서피스」로 경고합니다. 사용법: `<EmptyState variant="card" title="아직 받은 데이터가 없습니다" description="…" actions={…} />`.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.10.1...v0.11.0

## [0.10.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.10.1) — 2026-12-19

페이지 템플릿 액션 바의 좁은 너비 꼴 하나를 고쳤습니다. 내보내는 이름 · 속성 · 타입 · 화면 문구는 바뀌지 않았고, 쓰는 쪽 코드는 바꿀 것이 없습니다.

출시 2026-12-19 · 패치 버전(고침)

### Fixes

- **보조 액션이 하나인 액션 바**(`ListPage` · `DetailPage` · `OverviewPage`): 보조 액션이 하나뿐이면 좁은 너비(부모 480 아래)에서도 「더보기」로 접지 않고 버튼 그대로 둡니다. 앞에서는 항목 하나짜리 「더보기」 메뉴를 만들어, 그 액션을 쓰려면 두 번 눌러야 했습니다(Carbon · PatternFly 오버플로 메뉴는 자리가 모자랄 때만 · 액션 둘 이하에는 쓰지 않음). 넓을 때와 같은 [보조][주] 순서라 Tab 순서도 같습니다. 나눈 칸에 글이 들어가지 않으면 `ButtonGroup`이 한 열로 쌓고, 보조만 하나면 그 버튼이 줄을 채웁니다. 보조가 둘 이상일 때의 넘침은 그대로입니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.10.0...v0.10.1

## [0.10.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.10.0) — 2026-12-19

쓰는 앱이 요청한 기능을 더했습니다 — 필터 바의 기간을 버튼 한 칸으로 고르는 `DateRangePicker`, 작업 일정 막대 `Gantt`, `Popover` 비모달, 차트 높이 · 비교 시리즈, `StatTiles` 불러오는 중, 페이지 템플릿 주요 액션의 비활성 이유. 크기 0으로 접혀 보이지 않던 불러오는 중 자리도 고쳤습니다. 내보내는 이름 · 속성은 더해지기만 했고, 지우거나 이름을 바꾼 것은 없습니다. 모양이 바뀌는 곳은 아래 「Changes」 둘입니다.

출시 2026-12-19 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Changes

- **`StatTiles` 링크 없는 타일의 열**: 링크 타일과 같은 1 → 2 → 4 단계(자기 너비 560 · 900 기준)로 바꿨습니다. 앞에서는 최소 240 자동 채움이라 4칸이 3 + 1 줄로 갈렸습니다. 열 수 속성은 없습니다.
- **템플릿 안 불러오는 중 네모**: 페이지 템플릿의 본문 · 사이드 칸에 바로 둔 `Skeleton shape="box"`는 높이 6.25rem(Carbon SkeletonPlaceholder 기본 100px)으로 그립니다. 앞에서는 높이 0으로 접혀 보이지 않았습니다. 다른 높이가 필요하면 높이를 가진 부모로 감쌉니다.

### Features

- **`DateRangePicker`**: 필터 바 · 툴바의 기간을 버튼 한 칸으로 고릅니다. 누르면 창에서 미리 정한 범위(`presets`) · 시작 · 종료 입력 · 범위 달력(넓으면 두 달 · 좁으면 한 달)으로 고르고, 「적용」해야 값이 바뀝니다. 고른 범위의 이름이나 기간이 버튼 안 작은 칸과 버튼 이름에 들어갑니다. 해제는 창 아래 줄 왼쪽 끝 글 버튼입니다.
- **`DateRange`의 `width`**: `full`(기본) · `half` · `quarter` · `fit`. `fit`은 필드 둘 × 140 사이에 「~」를 두고 두 칸의 보이는 라벨을 숨깁니다(이름 「시작일」 · 「종료일」은 그대로 읽히고 「~」는 읽지 않음). 필터 바의 다른 칸과 입력 상자 위끝이 한 줄이고, 좁으면 줄바꿈합니다.
- **`Gantt`**: 작업마다 시작 · 끝을 시간 눈금 위 가로 막대로 그리는 차트입니다(`rows` · `from` · `to`). 진짜 표(작업 · 시작 · 종료 · 진행 + 막대 열)이고, 눈금 단위는 기간 길이로 일 · 주 · 달을 고르며 위 줄에 달 · 해를 둡니다. 진행은 막대 안 채움과 글로 보이고, 좁으면 가로 스크롤합니다. 종속선 · 끌어 편집 · 오늘 선은 없습니다.
- **`Popover`의 `isNonModal`**: 도면 · 지도 위 대상 하나의 제어 카드처럼, 카드가 열린 채 다른 대상을 한 번에 누를 수 있습니다(배경을 가리거나 막지 않음). 바깥 빈 곳 누름 · Esc · 스크롤로 닫히고, Esc는 연 버튼으로 포커스를 돌려줍니다. 하나만 열기는 앱이 `isOpen`으로 정합니다. 기본값은 `false`로 지금과 같습니다.
- **`AreaChart`의 `compare`**(`{ name, data }`): 지난 기간 같은 비교 값을 칠 없는 `muted` 점선으로 그립니다(네 테마에서 바탕과 3:1 이상). 비교 시리즈가 있으면 선 모양 범례 · 툴팁 두 줄 · 숨은 표 4열이 붙습니다. `Legend`의 행은 `line`(`solid` · `dotted`)으로 선 모양을 보이고 `value`를 비울 수 있습니다.
- **`Bars` · `AreaChart`의 `height`**(px): 그림 영역 높이를 대시보드 한 칸에 맞춥니다. 기본값은 224로 지금과 같습니다.
- **`StatTiles`의 `isLoading` · `skeletonTiles`**: 불러오는 중에는 같은 셀 모양에서 값만 스켈레톤으로 그려 자리가 밀리지 않습니다. 타일이 아직 없으면 `skeletonTiles`(기본 4) 칸을 그립니다.
- **페이지 템플릿 주요 액션의 `isDisabled` · `disabledReason`**(`ListPage` · `DetailPage` · `FormPage` · `OverviewPage`의 누르는 액션): 이유를 주면 액션 바 아래 보이는 글로 두고, 버튼은 흐린 채 포커스를 받아 이유와 함께 읽힙니다(`aria-disabled` · `aria-describedby`). 이유 없이 `isDisabled`만 주면 네이티브 비활성입니다. 제출 액션에는 없습니다.

### Fixes

- **크기 0으로 접힌 불러오는 중 자리**: 링크 `StatTiles`의 값 스켈레톤(너비 0)과, 세로 flex 부모(가운데 정렬 페이지 등) 안 `SkeletonGroup`(내용 너비 0)이 보이지 않던 것을 고쳤습니다.
- **`FilterPick`의 「필터 해제」**: react-aria Button으로 바꿔, Firefox · Safari에서 마우스로 눌러도 창이 닫히며 포커스가 필터 버튼으로 돌아옵니다.

### Docs

- **기록 보충**: `SiteFrame`의 보기 설정 슬롯 `settings`(헤더 아이콘 버튼 → 팝오버, 좁으면 메뉴 드로어 안)와 영역 문서 메뉴 슬롯 `sectionNav`는 0.9.2에 이미 실렸는데 그 판의 기록에서 빠졌습니다. 사용법은 컴포넌트 매니페스트 `SiteFrame`에 있습니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.9.2...v0.10.0

## [0.9.2](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.9.2) — 2026-12-19

`AdminFrame` 사이드바의 정렬선 결함 둘을 고쳤습니다. 내보내는 이름 · 속성 · 타입 · 화면 문구는 바뀌지 않았고, 쓰는 쪽 코드는 바꿀 것이 없습니다.

출시 2026-12-19 · 패치 버전(고침)

### Fixes

- **펼친 사이드바의 사람 행**: `user.items`가 있을 때 아래 칸의 사용자 메뉴 버튼이 가운데 정렬로 그려지던 것을 시작 정렬로 바꿨습니다. 아래 칸 좌우 여백은 메뉴 칸과 같은 16이고 버튼 안 여백은 0이라, 얼굴 왼쪽 끝이 메뉴 항목 상자(지금 위치의 바탕) 왼쪽 끝과 같습니다. 높이는 그대로입니다. 메뉴 없는 사람 행도 같은 선입니다.
- **좁은 너비 드로어의 사이드 메뉴**: `SideNav.Trigger`가 여는 드로어의 몸통 여백과 패널 여백이 겹쳐 메뉴가 두 겹 들여 그려지던 것을 고쳤습니다. 패널이 드로어 가장자리(좌우 · 아래)까지 차고 아래 칸 구분선도 끝까지 이어지며, 메뉴 항목 상자가 드로어 제목 시작선과 같습니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.9.1...v0.9.2

## [0.9.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.9.1) — 2026-12-14

0.9.0의 용어 변경 뒤 패키지 글에 남은 지어낸 말과, 기계 변경이 합성어 안까지 바꾼 오변환을 고쳤습니다. 화면 문구 · 내보내는 이름 · 속성 · 타입 · CSS · `data-*` 속성 · 린트 규칙 이름은 바뀌지 않았습니다.

출시 2026-12-14 · 패치 버전(고침)

### Fixes

- **테마 생성기 메모**: `kriedombu-ui theme`이 생성 CSS 주석에 남기는 메모를 업계 용어로 바꿨습니다(예: 삭제 버튼의 채움색을 강조색과 구별되게). 앱이 테마를 다시 생성하면 주석만 바뀝니다.
- **린트 · 개발 경고 메시지**: 같은 용어로 바꿨습니다(예: 하드코딩 색, 통계 타일처럼 쓰지 않음, 가로 카드 목록, `docs/getting-started.md` 섹션 5). 종료 코드와 검사 내용은 같습니다.
- **주석 · 매니페스트 · 문서**: 뜻이 여럿인 말을 컨텍스트에 맞는 업계 용어(셀 · 필드 · 슬롯 · 세그먼트 · 스플리터 · 트랙 · 데이터 포인트 · 다이얼로그 …)로 다시 골랐습니다.
- **합성어 오변환**: 0.9.0에서 낱말 안까지 바뀐 말을 되돌렸습니다(이니셜 · 가상 키보드 · 글자 · 줄바꿈 · 상단 내비게이션 바 · 버튼이면 …).
- **문서 인용**: `docs/getting-started.md`의 패널 실패 UI 문구 인용을 예제 코드의 「이 패널을 불러오지 못했습니다」에 맞췄습니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.9.0...v0.9.1

## [0.9.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.9.0) — 2026-12-14

용어를 업계 표준 용어로 맞췄습니다. 컴포넌트 · 문서 · 매니페스트 · 린트 메시지 · 화면 기본 문구에서 이 패키지만 쓰던 말을 디자인 시스템 · 웹 접근성 분야에서 통용되는 말(컴포넌트 · 템플릿 · 패널 · 필드 · 행 · 다이얼로그 · 업로드 …)로 바꾸고, 패키지 글(주석 포함)에 남아 있던 내부 기록 번호를 지웠습니다. 내보내는 이름 · 속성 · 타입 · CSS 클래스 · `data-*` 속성은 바뀌지 않았습니다. 호환되지 않는 변경이 있습니다 — 예제 페이지 폴더 이름, 매니페스트 키 · 값, 화면 기본 문구가 바뀌었습니다. 아래 「Migration」을 따릅니다.

출시 2026-12-14 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### ⚠️ Breaking changes

- **예제 페이지 golden → examples**: 패키지 파일 `dist/golden/<slug>.tsx`가 `dist/examples/<slug>.tsx`로, 목록 `golden.json`이 `examples.json`으로 바뀌었습니다. 문서 섹션 「Golden pages」는 「Example pages」(앵커 `#example-pages`)입니다.
- **매니페스트 키 `golden` → `examples`**: `components/manifest/index.json`의 예제 페이지 목록 키입니다. 다른 키(`replaces.hand` 등)는 그대로입니다.
- **매니페스트 · 린트 값**: 직접 만든 UI 종류 「통계 칸」 → 「통계 타일」, 「막대」 → 「진행 바」 · 서피스 종류 「판」 → 「패널」 · 유니언 멤버 이름 「갈래 n」 → 「유니언 멤버 n」입니다. 린트 규칙 이름은 그대로이고 메시지 글만 바뀌었습니다.
- **화면 기본 문구**: `CopyProvider`로 바꾸지 않은 앱은 아래 UI 문구가 바뀝니다. 앱 테스트가 이 글로 요소를 찾으면 고칩니다.

<!-- terms off -->

| 문구 키 | 전 | 뒤 |
| --- | --- | --- |
| `combo.open` | 「<이름> 보기 열기」 | 「<이름> 옵션 열기」 |
| `file.current` | 「올린 파일: <이름>」 | 「업로드한 파일: <이름>」 |
| `file.uploading` · `file.uploadingAny` · `file.progress` · `progress.uploading` | 「올리는 중」 | 「업로드 중」 |
| `pagination.size` | 「페이지당 줄 수」 | 「페이지당 행 수」 |
| `pagination.sizeOption` | 「n줄씩」 | 「n행씩」 |
| `lineCard.restored` · `undo.restored` | 「되살렸습니다」 | 「복원했습니다」 |
| `splitPane.label` | 「칸 너비 조절」 | 「패널 너비 조절」 |
| `splitPane.tools` | 「<이름> 단추」 | 「<이름> 버튼」 |
| `splitPane.startPane` | 「왼쪽 칸」 | 「왼쪽 패널」 |
| `confirm.irreversible` | 「한 번 하면 되돌릴 수 없습니다.」 | 「이 작업은 되돌릴 수 없습니다.」 |
| `confirm.typeMismatch` | 「입력한 글이 다릅니다. 같은 글을 입력해 주십시오.」 | 「입력한 내용이 일치하지 않습니다. 같은 내용을 입력해 주십시오.」 |
| `rowMenu.label` | 「『이름』 줄 메뉴」 | 「『이름』 행 메뉴」 |
| `errorSummary.hint` | 「항목을 누르면 그 칸으로 갑니다.」 | 「항목을 누르면 해당 입력란으로 이동합니다.」 |
| `busyNote.steps` | 「b단계 가운데 a단계」 | 「b단계 중 a단계」 |
| `busyNote.elapsed` | 「n초 지남」 | 「n초 경과」 |

<!-- terms on -->

### Changes

#### Docs

<!-- terms off -->
- README · `docs/` 문서 10개 · 앱 AGENTS.md 샘플 · 사용법 · 매니페스트 설명을 업계 용어로 다시 썼습니다(예: 부품 → 컴포넌트, 틀 → 템플릿, 판 → 패널, 칸 → 필드 · 셀 · 열, 단추 → 버튼, 창 → 다이얼로그, 띠 → 밴드).
<!-- terms on -->

### Fixes

- **패키지 글의 내부 기록 번호**: 컴포넌트 · 명령 · 예제 페이지 · 문서(주석 포함 — `dist`에 남음)에 남아 있던 이 레포 내부의 결정 · 단계 번호를 지웠습니다. 기술 설명은 그대로입니다.
<!-- terms off -->
- **명령 메시지**: `kriedombu-ui` 명령의 메시지 글을 같은 용어로 바꿨습니다(예: 「조립 검사 통과」 → 「컴포지션 검사 통과」, 「이유 없는 탈출」 → 「이유 없는 억제」). 종료 코드와 검사 내용은 같습니다.
<!-- terms on -->

### Migration

**예제 페이지 경로**

```text
전: node_modules/kriedombu-ui/dist/golden/<slug>.tsx
뒤: node_modules/kriedombu-ui/dist/examples/<slug>.tsx
```

- 앱 루트의 AGENTS.md(패키지 샘플 `components/manifest/AGENTS.md`를 옮긴 것)에서 경로를 바꾸거나 샘플을 다시 옮깁니다.
- 매니페스트를 읽는 도구는 키 `golden`을 `examples`로 바꿉니다.

**화면 기본 문구**

- 앱 테스트 · 스냅숏이 위 표의 옛 글로 요소를 찾으면 새 글로 바꿉니다.
- 옛 글을 그대로 쓰려면 `CopyProvider`로 그 키만 덮어씁니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.8.0...v0.9.0

## [0.8.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.8.0) — 2026-12-12

성능과 복원력을 다뤘습니다. 앱 번들이 작아지고, 자바스크립트가 하이드레이션 전에 누른 제출이 값을 주소에 포함하지 않으며, 오류 화면과 패널 하나만 실패할 때의 경계를 예제 페이지에 포함합니다. 문서는 짧은 README와 `docs/` 문서 10개로 나눴습니다. 호환되지 않는 변경이 있습니다 — 컴포지션 린트 규칙 `no-implicit-get`이 더해지고, `ProductCard`의 옛 `photo.ratio`를 제거했습니다. 아래 「Migration」을 따릅니다.

출시 2026-12-12 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### ⚠️ Breaking changes

- **컴포지션 린트 `no-implicit-get`**: `method` 없는 네이티브 `form`(기본 GET이라 친 값이 주소에 포함됨)과 비밀번호 필드가 든 `method="get"` 폼을 오류로 막습니다. 규칙은 열일곱입니다([Lint and checks](./docs/checks.md)).
- **`ProductCard`의 `photo.ratio` 제거**: 0.6.0부터 제거 예정이던 것입니다. 이미지 영역 비율은 카드 `ratio` 하나로 적고, `CardGrid` 안에서는 그리드 `photoRatio`가 정합니다.
- **`FormFrame`이 하이드레이션 전 제출을 막음**: `action` 없는 `FormFrame`은 자바스크립트가 하이드레이션 전에는 아무것도 보내지 않고(안의 제출 `Button`은 `aria-disabled` · 모양 그대로), 하이드레이션 후에는 브라우저 제출을 늘 막고 `onSubmit`만 호출합니다. 앱이 직접 막던 것(숨은 꺼진 버튼 등)은 제거해도 됩니다.

### Features

#### Components

- **`ErrorState` `focusTitle`**: 그려지면 제목에 포커스를 줍니다. 그리다 실패해 누른 버튼이 사라져도 스크린 리더가 제목을 읽습니다.
- **제출 `Button`의 기다림**: 폼 안 제출 `Button`이 `useFormStatus`로 보내는 동안 스스로 기다림 형태가 됩니다.
- **`FormFrame` `action`**: 주소 `action`을 주면 막지 않고 브라우저가 보내며, 기본 method는 `post`입니다.

#### Golden pages

- **오류 화면 셋**: 앱 루트의 `not-found.tsx` · `error.tsx` · `global-error.tsx`(`PlainFrame` + `ErrorState page` · 제목에 포커스)를 포함합니다([Error screens](./docs/getting-started.md#6-error-screens)).
- **패널 에러 바운더리**: `panel-boundary.tsx`(Next `catchError` + `ErrorState block` · 안에 `Suspense`)는 패널 하나가 실패해도 그 패널만 바꿉니다. `overview-page.tsx`가 씁니다.
- **로그인 · 주문서 폼**: `method="post"`입니다. 전에는 자바스크립트가 하이드레이션 전 제출이 비밀번호를 주소에 실었습니다.

#### Docs

- 짧은 README와 `docs/` 문서 10개(시작하기 · 컴포지션 · 템플릿 · 테마 · 린트와 검사 · AI 에이전트 · API · 지원 …)로 나눴습니다. 앱 AGENTS.md 샘플, 컴포지션 검사와 렌더 검사 메시지가 새 문서 위치를 가리킵니다. 라이선스는 MIT입니다.
- 오류 화면 섹션: 실패를 보이는 위치 표와 오류 기록 위치를 적었습니다.

### Fixes

- **앱 번들 크기**: 패키지 `package.json`의 `sideEffects`를 CSS만으로 적어, 쓰지 않는 컴포넌트가 앱 번들에서 빠집니다. 예제 앱의 빈 페이지 첫 로드 JS가 334.8KB에서 약 260KB로 줄었습니다.
- **운영에서 던지지 않음**: `SideNav`(루트 밖 하위 컴포넌트)와 `DataTable`(`rowName` 없음)은 운영에서 화면을 깨뜨리지 않고 개발 때만 알립니다.

### Migration

**method 없는 폼**

```tsx
// 전 — 기본 GET이라 친 값이 주소에 실립니다
<form action="/login">…</form>

// 뒤 — 서버로 보내면 post, 브라우저에서만 처리하면 FormFrame
<form action="/login" method="post">…</form>
```

**옛 `photo.ratio`**

```tsx
// 전
<ProductCard href={href} name={name} photo={{ src, ratio: "4:5" }} />

// 뒤 — 1:1(기본)이면 ratio를 빼고, 다른 비율은 카드에
<ProductCard href={href} name={name} photo={{ src }} ratio="4:5" />
```

- 앱 루트에 오류 화면이 없으면 예제 페이지 셋을 옮깁니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.7.0...v0.8.0

## [0.7.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.7.0) — 2026-12-12

스크린 리더(NVDA 2026.3.2 · VoiceOver)로 컴포넌트 페이지를 끝까지 들어 보고 나온 결함을 고쳤습니다([Accessibility](./docs/support.md#screen-readers)). 그림이 바뀌는 곳은 읽기 전용 `ComboBox`와 주소 검색 필드 설명 글뿐입니다. 호환되지 않는 변경이 있습니다 — `Panel`의 기본 루트가 `section`에서 `div`로 바뀌고, `ComboBox`가 포커스만으로 열리지 않습니다. 아래 「Migration」을 따릅니다.

출시 2026-12-12 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### ⚠️ Breaking changes

- **`Panel` 기본 루트 `section` → `div`**: 제목 있는 패널이 모두 영역(region) 랜드마크가 되어 랜드마크 목록이 길어지던 것을 줄였습니다. 패널은 제목(heading)으로 찾습니다. `ActivityPanel`도 따르고, `PhotoManager`는 명세대로 `section`을 유지합니다.
- **`ComboBox`는 포커스만으로 목록을 열지 않음**: Tab으로 들어오면 닫힌 채이고 ↓ · Alt+↓로 엽니다. 필드를 누르면 모든 보기가 열립니다. 포커스에 열린 목록이 바깥을 숨겨 스크린 리더가 필드에 갇히던 것을 고쳤습니다.
- **읽기 전용 `ComboBox`는 라벨과 값 텍스트로 그림**: 스크린 리더가 읽기 전용 콤보를 「편집 가능」으로 읽었습니다. `name`을 주면 값은 숨은 입력으로 폼에 나갑니다. 그림이 바뀝니다.
- **`SideNav` 루트 `aside` → `div`**: 안의 「주 메뉴」 `nav`가 랜드마크입니다.
- **`CommandResultSlot`의 포커스**: 포커스를 옮길 때(`show(결과, { focus: true })`)만 `tabIndex={-1}`을 달고 포커스가 떠나면 뗍니다. 앱이 이 슬롯에 직접 `focus()`를 호출하던 곳은 바꿔야 합니다.
- **`ProductCard` 배지 슬롯**: 배지를 둘 이상 전달하면 배지 슬롯 안에 숨긴 요소(낭독 경계)가 섞입니다. 배지를 자식 순서로 찾던 테스트는 고쳐야 합니다.

### Features

#### Templates

- **본문 건너뛰기 링크**: `SiteFrame` · `AdminFrame`의 첫 포커스에 「본문 바로 가기」 링크가 생깁니다. `#main`으로 가고, 포커스 전에는 보이지 않습니다.

#### Components

- **차트 데이터 표**: `Bars` · `AreaChart`가 그림 값을 숨긴 데이터 표로도 냅니다.
- **`Meter` · `ProgressBar`**: 역할 · 값 · 이름을 바에 둡니다.
- **빈 값**: 「—」는 `EmptyValue`(「값 없음」)로 읽습니다.

#### Tokens & themes

- **UI 문구(`copy`) 키 추가**: `select.invalid` · `filter.on` · `filter.off` · `table.selectColumn` · `file.retryOne` · `alert.kind` · `nav.skip`. 빼거나 바꾼 키는 없습니다.

### Fixes

- **보이는 띄어쓰기가 낭독에서 사라지지 않음**: 시각적으로 숨긴 텍스트 앞뒤에 공백을 두고(`.kui-sr-only`), 셀 사이에는 숨긴 공백(`SrGap`)을 둡니다.
- **「빈줄」로 읽던 위치**: 블록(표)을 싸는 숨김은 공백 없는 `.kui-sr-block`을 씁니다(`Bars` · `AreaChart` 숨긴 데이터 표 앞뒤 · `Banner` 제목과 설명 사이). 탭이 모두 막힌 `Tabs`의 빈 패널에는 포커스가 서지 않습니다.
- **붙여 읽던 글**: NVDA가 나란히 선 글을 「재고 있음신상품」처럼 붙여 읽던 것을 고쳤습니다. `StatusBadge` · `Tag` · `Mark` · `DueText`의 글 앞뒤와 `ProductCard` 배지 슬롯 · `CellStack` · `DetailList` 설명 · `StickyBarItem` · `FileList` · `FileValue`의 글 사이에 보이지 않는 낭독 경계를 두었습니다. `Price`는 `role="paragraph"`를 답니다. 모양은 그대로입니다.
- **말하지 않던 상태**: 고르기 오류 「입력 오류」 · 찜 처리 중 · 필터 체크 항목 「선택됨 / 선택 안 됨」 · 「하나 이상」 그룹 필수 · 표 고르기 열 「선택」이 들리고, 지금 위치는 `aria-current`로 알립니다. 정렬 못 하는 표 헤더에는 이벤트 핸들러를 달지 않습니다.
- **읽기 전용 표시**: `RadioGroup` · `ChoiceCard`(하나) · `SegmentedControl` · `DateField` · `DateRange` · `TimeField`의 읽기 전용은 이름 끝에 「읽기 전용」을 시각적으로 숨긴 텍스트로 붙입니다(NVDA가 이 역할들의 읽기 전용을 말하지 않음). 그림은 그대로입니다.
- **얼럿 종류와 수**: 얼럿 종류(제목 맨 앞 — `ErrorSummary` · `CommandResult` 그룹 이름도 「오류 …」 · 「성공 …」로 시작) · 항목 안 수 배지(「n개」)는 시각적으로 숨긴 텍스트로 읽습니다. `ErrorSummary` 제목은 `h2`입니다.
- **검색 안의 검색**: `FilterBar` · `ListPanel` 툴바 안의 `SearchField`는 `form`에 검색 역할 · 이름을 달지 않습니다. 주소 검색 필드는 `aria-haspopup="dialog"`를 답니다.
- **`OTPField`**: VoiceOver가 번호가 든 필드에 갇혀 다음 글로 넘어가지 못하던 것을 고쳤습니다.
- **`PhotoManager`**: 사진을 옮기거나(위로 · 아래로) 바꾼 뒤 포커스가 같은 사진의 버튼으로 돌아옵니다. 느린 기기에서 곧 사라질 버튼으로 포커스가 가던 것을 고쳤습니다.
- **고스트 클릭**: 클릭으로 다이얼로그가 닫히거나 버튼이 사라진 뒤, 같은 더블클릭의 두 번째 클릭이 같은 위치에 새로 온 다른 컨트롤을 누르던 것을 막습니다. 앱 루트의 `NextRouter`(`AriaRouter`)가 켜므로 앱에서 바꿀 것은 없습니다. 따로 누른 클릭 · 같은 컨트롤의 더블클릭 · 500ms가 지난 클릭 · 키보드는 그대로입니다.

### Lint & checks

- **`kui-local/sr-gap` · `kui-local/sr-blank`**: 낭독 경계가 빠진 셀 사이와, 블록을 싸는 숨김의 공백을 막습니다(패키지 안쪽 린트 — 앱 린트는 그대로).

### Migration

**패널을 영역(region) 랜드마크로 쓰던 곳**

```tsx
// 전 — 제목만 주면 영역(region)이 되었습니다
<Panel title="배송 정보">…</Panel>

// 뒤 — 영역(region)이 꼭 필요할 때만 루트와 이름을 줍니다
<Panel as="section" title="배송 정보">…</Panel>
```

- 앱이 따로 그리던 「본문 바로 가기」가 있으면 제거합니다(두 번 나옵니다).
- `CommandResultSlot`에 직접 `focus()`를 호출하던 곳은 `show(결과, { focus: true })`로 바꿉니다.
- `ComboBox`가 포커스에 열린다고 기대하던 테스트는 ↓ 키나 클릭으로 엽니다.
- `ProductCard` 배지를 자식 순서로 찾던 테스트는 배지 글이나 역할로 찾습니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.6.1...v0.7.0

## [0.6.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.6.1) — 2026-12-09

`DataTable`의 좁은 너비 리스트 형태에서 긴 셀 글이 셀 밖으로 넘치던 것을 고쳤습니다. 속성 이름은 바뀌지 않았습니다.

출시 2026-12-09 · 패치 버전(고침)

### Fixes

- **`DataTable`**: 좁은 너비 리스트 형태의 값 셀 · 제목 셀에서 `CellText`(16rem) · `CellLink`(18rem)가 셀보다 넓으면 셀 밖으로 넘쳤습니다. 이제 셀 안에서 말줄임합니다.
- **`Truncate`**: `maxWidth` 값이 CSS 변수 `--kui-truncate-max`로 넘어갑니다. 리스트 형태에서만 `min(최대, 100%)`로 묶고, 표 셀 · 그리드 열은 고정 최대 너비 그대로라 열이 글 전체 너비로 늘지 않습니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.6.0...v0.6.1

## [0.6.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.6.0) — 2026-12-08

페이지 템플릿이 그리는 슬롯이 늘었습니다(`FocusPage header`, `DetailPage headerAt` · `mainSticky`, 히어로 `eyebrow`). 배치 컴포넌트에 가로 카드 그리드와 시작 방향 사이드 영역이 생겼고, 차트 축용 짧은 날짜 글이 추가됐습니다. 호환되지 않는 변경은 없습니다. 다만 컴포지션 린트와 렌더 검사가 더 많은 패턴을 잡으므로 앱에서 새 실패가 날 수 있습니다.

출시 2026-12-08 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Features

#### Templates

- **`FocusPage` `header`**: 템플릿이 패널(`Panel`)과 페이지 제목을 그립니다. `header`(제목 · 설명 · `isHidden`만)를 주면 패널 안 맨 위에 제목 h1(`--kui-t` 700 — 다른 페이지 템플릿 제목과 같은 크기)과 설명(`--kui-x` 보조 텍스트 색)이 서고, `children`은 패널 안 내용(폼)이 됩니다.
- **`FocusPage` 간격**: 제목 ↔ 설명, 헤더 ↔ 폼 사이는 `--kui-k`입니다. 한 열 사이는 16 그대로입니다.
- **`FocusPage` `top` · `notice`**: `top`은 패널 위 로고 행(고리 + 이름), `notice`는 패널 밖 위 얼럿 영역(로그인 실패 `Alert`)입니다.
- **`FocusPage`가 받지 않는 것**: 상태 · 번호 · 밴드 · 제목 크기 · 헤더 액션은 tsc 오류입니다.
- **`FocusPage` 옛 패턴**: `header` 없이 `children`을 한 열로 넣고 패널을 앱이 그리던 패턴도 그대로 받습니다. 이때 `top` · `notice`는 `children` 앞에 섭니다.
- **`DetailPage` `headerAt`**: 헤더를 사이드 영역 맨 위에 둘 수 있습니다. 값은 `"top"`(기본 — 두 열 위 전체 너비)과 `"aside"`이고, 상품 상세처럼 제목이 사진 옆에 서는 화면에 씁니다.
- **`headerAt="aside"` 배치**: 같은 `header` 하나로 사이드 영역 맨 위에 제목 h1 · 설명 · 번호 · 상태를 그립니다. `asideSticky`면 함께 sticky가 되고, 좁은 너비(한 열)에서는 사진 → 제목 → 구매 영역 순서입니다. 제목과 설명 사이는 4입니다.
- **`headerAt="aside"` 제약**: 헤더 액션(`primaryAction` · `secondaryActions`) · `header.band` · `header.parentLink`는 받지 않고 `aside`가 있어야 합니다(tsc 오류). 구매 버튼은 사이드 영역 내용으로 둡니다.
- **`headerAt="aside"` 불러오는 중**: `loading` 동안 사이드 영역이 스켈레톤이므로 템플릿이 스크린 리더 전용 제목(h1)을 따로 둡니다.
- **`DetailPage` `mainSticky`**: 본문 영역(사진 영역)도 내릴 때 통째로 sticky가 됩니다. `asideSticky`와 따로 켜고 끄며, 둘 다 켤 수 있습니다.
- **`mainSticky` 조건**: 사이드 영역이 있는 두 열일 때만 따라옵니다(사이드 영역 320 · 256은 부모 너비 800부터, `half`는 760부터). 위치는 사이드 영역과 같이 헤더 아래 `--sec`입니다.
- **`mainSticky` 높이 기준**: 본문 영역이 쓸 수 있는 높이(`--kui-screen-h` − 헤더 − 위 틈)보다 길면 sticky가 되지 않습니다. 높이 480 아래 화면은 자바스크립트 전에도 sticky가 되지 않습니다(WCAG C34).
- **`asideSticky` + `mainSticky`**: 영역마다 따로 측정합니다. 짧은 영역은 sticky가 되고 긴 영역은 풀립니다(펼침 그룹이 열려 구매 영역이 길어지면 사진 영역만 sticky).
- **`OverviewPage` `hero.eyebrow`**: 제목 위 짧은 분류 글 슬롯입니다. 글만 받고(`eyebrow?: string` — 요소 · 필 · 아이콘은 tsc 오류), 템플릿이 제목(h1) 밖 바로 위에 그립니다.
- **`hero.eyebrow` 모양**: `Banner`의 eyebrow와 같습니다(`--kui-x` 보조 텍스트 색 · 제목과 사이 4). 20자 안쪽으로 씁니다.
- **`OverviewPage` 히어로 설명 글**: `hero.text`가 `--kui-s` 보조 텍스트로 한 단계 커집니다(compact 16 · regular 18 · roomy 20). 전에는 `--kui-x`였습니다. 앱에서 고칠 것 없음.
- **히어로 간격**: [분류 글 · 제목] ↔ 설명 사이가 `--kui-space-5`(24)로 넓어집니다. 분류 글 ↔ 제목 사이 4, 설명 ↔ 액션 바 사이는 그대로입니다. 밴드 글 영역 안에 분류 글과 제목을 묶는 영역(`.kui-hero-head`)이 하나 생겼습니다.
- **히어로만 바뀜**: 헤더 설명 줄과 `PageHead size="display"`의 설명은 `--kui-x` 그대로입니다.

#### Components

- **`CardGrid orientation="horizontal"`**: 그림 + 글이 가로로 놓인 가로 카드 목록 그리드입니다. 안의 `ProductCard` · `LinkCard`(card)는 `orientation`을 적지 않고 그리드를 따릅니다. 카드에 다르게 적으면 그리드가 이기고 개발 중 경고가 납니다.
- **가로 그리드 열**: 최소 열 너비 256 하나로 끝까지 채웁니다(열 수를 적지 않음). 부모 1168에서 네 열, 928에서 세 열, 좁으면 한 열입니다. 틈은 세로 카드와 같습니다(행 `max(--kui-card-p, 16)` · 열 16 · `cardVariant="inset"`이면 그 0.75).
- **가로 그리드 제약**: `orientation="horizontal"`은 `size` · `photoRatio`를 받지 않습니다(tsc 오류). 목록 시맨틱(`ul` · `li`)은 그대로입니다.
- **`FilterToggle`**: 왼쪽 필터 영역(`Split layout="filter"`)이 숨는 너비(영역 상자 760 아래)에서만 보이는 필터 드로어 버튼 슬롯입니다. 화면 너비가 아니라 영역 너비를 측정하므로, 화면 약 800–1023에서 영역과 버튼이 함께 보이지 않습니다.
- **`ListPageFilterToggle`**: `FilterToggle`과 같은 것으로 남습니다. `Split filter` 상자가 컨테이너 쿼리 이름 `kui-filter`를 열고, 옛 이름 `kui-list`는 제거했습니다.
- **`FilterDrawer placement="auto"`**: 화면 768 아래는 bottom sheet, 위는 오른쪽 드로어를 하나로 고릅니다. 서버 렌더와 첫 렌더는 bottom sheet이고, 열린 채 임계값을 넘으면 닫지 않고 놓임만 바뀝니다. 화면 너비 클래스로 드로어 두 개를 그려 하나를 숨기던 코드는 이것 하나로 옮깁니다.
- **`Split asideAt="start"`**: `layout="aside"`의 사이드 영역을 시작 방향에 둡니다(「좁은 그림 + 글」 패턴). 첫째 자식이 시작 영역이고, 보이는 순서와 DOM 순서가 같습니다.
- **`asideAt="start"` 너비**: `asideWidth` 320 · 256, 두 열이 되는 부모 800은 그대로입니다. 800 아래에서는 시작 영역이 위로 쌓이고 영역 너비 그대로 시작선에 맞춥니다.
- **`asideAt` 제약**: `layout="aside"`만 받습니다(`half` · `filter`는 tsc 오류). 기본은 `end`(지금과 같음)입니다.
- **`CardGrid`는 카드를 숨기지 않음**: 좁은 너비에서 n번째부터 카드를 숨기는 기능은 두지 않습니다. 숨기면 그 너비의 사용자가 항목을 잃기 때문입니다(WCAG 1.4.10). 마지막 행을 맞추려면 앱이 카드 개수(넷 · 여섯)를 고릅니다. 코드 바뀜은 없고 사용법 · README에 적었습니다.

#### Functions & hooks

- **`dateText(value, { style: "short", today? })`**: 차트 축용 짧은 형식 「10.12」를 냅니다. `today`(기준 날)와 해가 다르면 숫자 형식 「2025.12.29」로 냅니다. 짧은 형식은 요일을 받지 않습니다(타입으로 막음).
- **`dateRangeText(from, to, { style: "short", today })`**: 툴팁 · 글 요약의 기간 「11.16 - 11.22」를 냅니다. 양 끝마다 같은 연도 규칙을 따릅니다.
- **차트 날짜 글**: `Bars` · `AreaChart`의 날짜 축 `label`은 짧은 형식, 툴팁 `range`는 `dateRangeText` · `dateText`로 만든다고 사용법에 적었습니다. 컴포넌트 API는 그대로입니다.
- **날짜 글 범위**: 런타임 ICU 없이 계산합니다. 하이픈 형식 「2026-10-12」와 24시간 「09:00」은 지금처럼 내지 않습니다.

### Fixes

- **`AdminFrame`**: 사이드 내비게이션 아래 끝 사용자 메뉴 버튼이나 상단 바에 포커스가 가도 문서가 밀리지 않습니다. 템플릿 위 밴드(`--kui-top-h`)가 보이는 동안 사이드 내비게이션이 그만큼 줄어 첫 화면에서 아래 끝이 화면 안에 있습니다. 밴드가 없는 화면의 모양은 그대로이고, 앱에서 고칠 것 없음.

### Lint & checks

앱에서 새 실패가 날 수 있습니다. 메시지가 고칠 것과 대신 쓸 컴포넌트를 가리킵니다. 정말 예외인 린트 위치는 그 줄 위에 `kui-allow 규칙: 이유`를 적습니다(`kriedombu-ui check`가 억제 목록으로 집계).

- **`no-page-skeleton`**: `SectionHead level={1}`도 실패입니다. 페이지 제목(h1)을 섹션 헤더로 만드는 두 번째 길이었습니다. 대신 `FocusPage header.title` 등 페이지 템플릿의 제목을 씁니다.
- **`no-hand-date`**: 패키지 날짜 글 자르기(`dateText(…).slice(5)` · `split` · `replace`)와 ISO 글 조각 이어 붙이기(`${iso.slice(5, 7)}.${iso.slice(8, 10)}`)를 잡습니다. 대신 `dateText(value, { style: "short" })`를 씁니다.
- **`no-hand-grid` · `no-arbitrary-width` 안내**: 메시지에 세 줄을 더했습니다. 직접 만든 그리드로 세운 가로 카드는 `CardGrid orientation="horizontal"`, 반반 `half`나 `grid-cols-[11rem_1fr]`로 세운 「좁은 그림 + 글」은 `Split asideAt="start"`, 「주 + 보조」(2 : 1) 영역은 `Split layout="aside"`(사이드 영역 320 · 256)입니다. 비율 열(2fr 1fr)은 두지 않습니다.
- **직접 만든 패턴 규칙이 앱 컴포넌트를 봄**: `no-hand-grid` · `no-hand-surface` · `no-hand-sticky` · `no-hand-meter` · `no-hand-overlap`이 네이티브 요소 · 바깥 패키지 요소에 더해 앱 컴포넌트(`./parts`에서 가져온 것 · 같은 파일에서 만든 것)와 HeroUI 요소에 전달한 class도 봅니다. 예를 들어 `<RowCards className={cards} />`(`const cards = "grid gap-4 md:grid-cols-2"`)도 직접 만든 그리드이므로 `CardGrid` · `Columns`로 옮깁니다.
- **class를 받는 속성**: `className` · `classNames`와 앱 컴포넌트의 `*ClassName`(`itemClassName` 등)을 봅니다. kui 컴포넌트에 전달한 class는 지금처럼 `no-restyle`만 잡습니다.
- **같은 파일 상수 풀기**: const · let 값, 템플릿 글 조각, `cn()` · `clsx()` · `twMerge()` 인자, 조건 양쪽을 한 도우미로 풉니다. `no-stat-panel`도 상수에 담은 제목(`const label = "등급 — 플러스"` → `<Panel title={label} />`)을 잡습니다.
- **`measure:assembly`**: 컴포지션 측정 스크립트도 같은 판정으로 셉니다. 앱 컴포넌트 · HeroUI에 붙은 서피스 조합은 「1 직접 만든 서피스」, 「1′ 덧칠한 서피스」은 kui 컴포넌트에 붙은 것만 셉니다(두 줄의 합은 같음).
- **`hook lint`**: 고친 파일이 검사할 폴더(`KUI_CHECK_DIRS` · `package.json "kriedombu-ui".check` · 없으면 `app` · `src` · `components` · `lib` · `hooks`) 밖이면 오버라이드 검사(`check`)를 돌리지 않습니다. 테스트 스크립트의 `[data-slot=…]` 선택자를 오버라이드로 보고 막던 것을 고쳤습니다. 앱의 ESLint는 앱 설정 그대로 돕니다.
- **렌더 검사 transform**: `kriedombu-ui render` · `checkRender` · `hook stop`이 검사하는 동안 transform(`transform` · `translate` · `rotate` · `scale`)을 끄고 레이아웃 좌표로 측정합니다. 끝나면 인라인 스타일을 되돌립니다. 기운 표지(`-rotate-12` 래퍼 안 `Photo`) 안 줄 제한 글을 잘림으로 보던 오탐이 사라집니다.
- **렌더 검사 잘림 판정**: 잘린 글 · 잘린 버튼은 자르는 상자의 좌표계에서 측정합니다. 기운 상자 안에서 정말 넘친 글과 밀려 나간 줄은 그대로 위반입니다. 크기 0인 그림 · 필 판별도 레이아웃 크기로 측정합니다.
- **렌더 검사 크기 0인 컨테이너**: 보이는 크기 컨테인먼트 컨테이너(`container-type`이 `inline-size` · `size` — `Panel` 등)에 글이나 자식이 있는데 내용 너비가 1px 아래면 위반입니다. `self-start` · `items-start` · `w-fit` 래퍼 안에서 너비가 0이 되므로, 래퍼를 늘이거나 `Row` · `Split`의 영역에 둡니다. 보고서에 `zeroBoxes`가 생깁니다.

### Migration

**`FocusPage`** — 패널 안 `SectionHead level={1}`이나 네이티브 `h1`로 제목을 그리던 로그인 화면. 제목 크기가 `SectionHead`(`--kui-s`)에서 `--kui-t`로 한 단계 커집니다.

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

**`DetailPage headerAt`** — 사이드 영역 맨 위에 네이티브 `h1`을 직접 그리던 상품 상세.

```tsx
// 전
<DetailPage asideWidth="half" aside={<>{/* kui-allow no-page-skeleton: … */}<h1>{name}</h1><p>{spec}</p><Price … /></>}>
// 뒤
<DetailPage headerAt="aside" header={{ title: name, description: spec }} asideWidth="half" aside={<Price … />}>
```

**`DetailPage mainSticky`** — 사진 영역에 직접 `sticky`를 걸던 상품 상세(`kui-allow no-hand-sticky`). 위 틈이 0에서 `--sec`(compact 24 · regular 32 · roomy 40)로 바뀌어 사이드 영역과 윗선이 맞습니다.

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

**`hero.eyebrow`** — 설명 글 앞에 분류를 붙이던 첫 화면.

```tsx
// 전
hero={{ title: "…", text: "자리표시 — 보조 설명 문장." }}
// 뒤
hero={{ eyebrow: "자리표시", title: "…", text: "보조 설명 문장." }}
```

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.5.1...v0.6.0

## [0.5.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.5.1) — 2026-12-08

렌더 검사와 컴포지션 린트가 놓치던 패턴을 더 잡고, `TextLink` · `Photo` · `LinkCard`의 결함 셋을 고쳤습니다. 컴포넌트 고침은 앱에서 고칠 것 없음. 검사가 늘어 앱에서 새 실패가 날 수 있습니다.

출시 2026-12-08 · 패치 버전(고침)

### Fixes

- **`TextLink isStandalone`**: 글 맞춤을 부모에게 맡깁니다. 세로 flex 영역에서 링크가 영역 너비로 늘면 글이 가운데로 쏠리던 것을 고쳤습니다. 가운데 둘 위치는 부모가 `text-align` · 정렬로 정합니다.
- **`Photo placeholder="tone"` 표지 글(`cover`)**: 글 크기가 칸의 짧은 변을 따릅니다(cqw → cqmin). 세로 칸(2:3 · 3:4 · 1:1)은 그대로이고, 가로 칸(4:3 · 16:9)은 높이에 맞춰 줄어 제목 네 줄과 보조 글이 칸 안에 남습니다.
- **`Photo` 작은 썸네일**: 짧은 변이 120px 아래(제목 12px 아래)면 표지 글을 숨기고 색 · 위 선만 보입니다. 이름은 그대로 `alt`가 집니다.
- **`LinkCard` 제목**: 두 줄에서 말줄임합니다(`ProductCard` 이름과 같은 패턴). 링크의 접근 가능한 이름은 전체 글 그대로입니다.

### Lint & checks

앱에서 새 실패가 날 수 있습니다. 메시지가 고칠 것과 대신 쓸 컴포넌트를 가리킵니다. 정말 예외인 린트 위치는 그 줄 위에 `kui-allow 규칙: 이유`를 적습니다(`kriedombu-ui check`가 억제 목록으로 집계).

- **렌더 검사 ⑨ 크기 0인 그림**: `kriedombu-ui render` · `kriedombu-ui/testing` `checkRender` · `hook stop`이 보이는 이미지 영역(`Photo` — `data-slot="photo"` · 사진 관리 칸 `data-photo`)의 너비이나 높이가 1px 아래면 위반으로 봅니다. 세로 flex 패널 안에서 `mx-auto max-w-…`로만 감싸면 비율만 있는 이미지 영역이 0×0이 됩니다. 래퍼에 너비를 주거나 `Row` · `Split`의 영역에 둡니다. 보고서에 `zeroPhotos`가 생깁니다.
- **렌더 검사 ⑩ 잘린 글**: 글 줄이 잘라 내는 상자(`overflow: hidden` · `clip`)에 걸쳐 일부만 보이면 위반입니다(줄의 세로 끝은 줄 높이 · 임계값 1px). 스크롤 영역, `position: fixed` 바깥, 스크린 리더 전용 숨김, 말줄임(`text-overflow: ellipsis`)의 가로 접힘, 줄 제한으로 모두 가려진 줄은 세지 않습니다. 보고서에 `clippedText`가 생깁니다.
- **`no-hand-surface`**: 테두리 · 그림자 없는 직접 만든 패널도 잡습니다. 둥근 radius + 패널 바탕(`bg-surface` · `bg-surface-secondary` · `bg-surface-tertiary` · `bg-panel` · `bg-(--panel…)` · `bg-(--surface…)` · `bg-[var(--…)]`) + 여백은 `Panel`을 씁니다. `rounded-full`뿐인 바탕과 다른 역할 바탕(채움)은 잡지 않습니다.
- **새 규칙 `no-hand-meter`**: 낮은 둥근 바(`overflow-hidden` + `rounded-full` + `h-px` … `h-3`) 안 자식의 `style` 너비(식 · 100% 아닌 %)이나 `transform`(scaleX · translateX 식)으로 만든 진행 바를 잡습니다. 양 · 한도는 `Meter`, 일의 진행은 `ProgressBar`를 씁니다. 매니페스트 `Meter` · `ProgressBar`의 `replaces.hand`에 「막대」를 더했습니다.
- **새 규칙 `no-hand-overlap`**: `absolute` + 음수 위치(`-top-N` · `-left-N` · `-right-N` · `-bottom-N` · `-inset-N` · `-start/-end-N` · `-translate-x/y-N` · `top-[-…]`)를 준 요소가 `Photo`나 이름이 `Photo`로 끝나는 컴포넌트를 감싸면 잡습니다. 그림은 패널 안(`Panel` 안 `Row` 영역)에 둡니다. 가운데 맞춤 `-translate-x/y-1/2`와 그림 없는 겹침(배지)은 잡지 않습니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.5.0...v0.5.1

## [0.5.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.5.0) — 2026-12-07

셸 템플릿(`SiteFrame` · `AdminFrame`)과 페이지 템플릿이 헤더 검색 · 계정 메뉴 · 히어로 · 밴드 · sticky 사이드 영역 같은 슬롯을 데이터로 받습니다. 앱이 `kui-allow`로 직접 그리던 영역을 템플릿으로 옮길 수 있습니다. 호환되지 않는 변경이 하나 있습니다 — `SummaryPanel`의 `isSticky`를 제거했으니 `asideSticky`로 옮깁니다. 컴포지션 린트 규칙이 아홉에서 열넷으로 늘어 앱에서 새 실패가 날 수 있습니다.

출시 2026-12-07 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### ⚠️ Breaking changes

- **`SummaryPanel` `isSticky` 제거**: sticky로 붙이는 방법을 페이지 템플릿의 `asideSticky` 하나로 모았습니다. 쓰던 곳은 tsc 오류가 납니다. 아래 「Migration」을 따릅니다.

### Features

#### Templates

- **`SiteFrame` 새 슬롯**: 헤더 검색 · 주요 액션 · 계정 메뉴 · 헤더 위 밴드 · 푸터 여러 열 · 로고 행을 받습니다. 모두 데이터로 받고 템플릿이 그립니다. 새 속성은 모두 선택이라 기존 코드는 그대로 돕니다.
- **`SiteFrame` 헤더 순서**: 로고 → 메뉴 → 검색 → 아이콘 링크 → 모드 → 주요 액션 → 계정 → 드로어 버튼으로 고정입니다.
- **`SiteFrame` `search`**: `{ action, label, placeholder?, name? }`(타입 `SiteFrameSearch`). 셸 너비 1024부터 헤더 안 검색 필드(256), 그 아래는 돋보기 버튼 → 위 드로어입니다. 자바스크립트 전에는 GET 폼, 하이드레이션 후에는 앱 안 이동이고, `action`은 질의 없는 경로로 줍니다.
- **`SiteFrame` `action`**: `{ label, href }`(타입 `SiteFrameAction`) solid 버튼 하나입니다. 셸 너비 640부터 헤더에 보이고, 그 아래는 메뉴 드로어의 한 항목입니다.
- **`SiteFrame` `account`**: `{ name, description?, avatar?, items }`(타입 `SiteFrameAccount`). 이니셜(그림이 있으면 아바타) 32 + 이름 메뉴 버튼이고, 접근 가능한 이름은 「사용자 메뉴: 이름」입니다.
- **사용자 메뉴 항목**: `items`는 그룹 배열이고 그룹 사이에 구분선을 그립니다. 항목은 링크(`href`)나 press(`onPress(opener)` — 로그아웃) 둘 중 하나입니다(타입 `UserMenuItem` · `UserMenuGroup` — `AdminFrame`과 같은 형태).
- **`SiteFrame` `top`**: `{ label, text, shortText?, action? }`(타입 `SiteFrameTop` — `Banner variant="strip"` 데이터). 붙은 헤더 밖 위라 내리면 사라지고, 높이는 `--kui-top-h`에 적힙니다.
- **`SiteFrame` `footer.groups` · `footer.logo`**: 여러 열(열 제목 + 링크 · 타입 `SiteFrameFooterGroup`)과 로고(헤더 로고를 글 줄 위에 한 번 더)입니다. 순서는 여러 열 → 로고 행 → 글 줄 → 하단 메뉴입니다.
- **`SiteFrame` `navWideFrom: 768 | 1024`**: 가로 메뉴가 보이기 시작하는 셸 너비입니다(기본 1024). 그 아래는 메뉴 · 모드 · 계정이 드로어로 갑니다.
- **`SiteFrame` 바뀌는 모양**: 속성을 전달하지 않아도 바뀝니다. 모드 버튼은 `navWideFrom` 아래에서 헤더 아이콘 대신 드로어 항목으로 가고, 셸은 짧은 페이지에서도 화면 높이(`--kui-screen-h` − `--kui-top-h`)를 채워 푸터가 화면 아래에 섭니다.
- **`AdminFrame` `user.items`**: 사용자 메뉴 항목 그룹입니다(타입 `UserMenuGroup[]` — `SiteFrame account.items`와 같음). 항목 글은 모두 보통 글이고 로그아웃도 위험 색이 아닙니다.
- **`AdminFrame` 사용자 메뉴 버튼**: `items`가 있으면 사이드 내비게이션 아래 사람 행이 메뉴 버튼이 됩니다(아바타 + 이름 · 보조, 접근 가능한 이름 「사용자 메뉴: 이름 보조」, 메뉴는 위로 열림). 접힌 사이드바(56)에서는 아바타만 보이고 올리면 이름 툴팁이 바로 뜹니다. `items`가 없으면 지금처럼 사람만 그립니다.
- **`AdminFrame` `user.avatar`**: 아바타 그림 주소입니다(없으면 이니셜). 타입 `AdminFrameUser`를 내보냅니다.
- **`AdminFrame` `defaultIsRail` · `isRail` · `onRailChange`**: `SideNav`와 같은 이름의 접힘 셋입니다. 패키지는 쿠키를 쓰지 않습니다. 서버 레이아웃이 쿠키를 읽어 `defaultIsRail`로 전달하면 첫 렌더부터 그 너비이고, 바뀌면 `onRailChange`에서 앱이 적습니다.
- **`AdminFrame` `current`**: 사이드 내비게이션의 지금 위치(href · `null`이면 없음)입니다. 안 주면 지금처럼 `NavLocation` 주소로 가장 구체적인 링크를 고릅니다.
- **액션 `icon`**: 페이지 템플릿의 액션 데이터가 아이콘 컴포넌트를 받습니다(`icon: Plus` — 글 앞 16). 한 줄에서 아이콘이 있는 액션과 없는 액션을 섞지 않습니다(개발 중 경고 · 렌더 검사 ⑦). 인쇄(`{ print: true }`)는 `icon`을 받지 않고, 다른 액션이 아이콘을 받으면 그림이 붙습니다.
- **보조 슬롯 `MenuAction`**: `{ label, menu: MenuSection[], onAction(id, opener), icon?, isDisabled?, isPending? }`. 템플릿이 테두리 버튼 + 글 + 꺾쇠와 `Menu`를 그립니다(역할 변경 · 상태 변경, 하나 선택 그룹은 `selectionMode: "single"`). 주 슬롯에는 둘 수 없습니다.
- **보조 액션 `tone: "danger"` · `isDisabled`**: 위험 액션(비활성화 · 삭제)은 테두리 + 위험 글로 그립니다. `isDisabled`는 press · 메뉴 버튼이 받습니다.
- **`PressAction.onPress(opener)`**: 연 버튼을 받습니다. 확인 다이얼로그가 닫히면 포커스를 돌려줄 위치이고, 「더보기」로 접혔으면 그 버튼입니다. `() => …`도 그대로 됩니다.
- **액션 넘침 접기**: 넓은 너비는 주 하나 + 보조 둘까지 버튼, 나머지는 「더보기」 메뉴(이름 붙은 메뉴는 제 섹션 · 위험은 맨 아래 섹션)입니다. 부모 너비 480 아래는 보조를 모두 「더보기」 하나로 접고 주는 남깁니다. `FormPage`의 [취소][저장]은 접지 않습니다. 글은 `copy.pageHead.more`입니다.
- **제출 액션 위치**: 제출(`type: "submit"`)은 주 슬롯만 받습니다. 보조 슬롯에 두던 제출은 tsc 오류입니다.
- **`header.badge.icon`**: 상태 배지의 뜻 있는 아이콘입니다(`StatusBadge icon` 그대로 — 초대 대기의 편지 등).
- **`header.meta` · `description` 긴 글**: 긴 이메일 · 번호는 템플릿이 영역 안에서 끊습니다(자르지 않음). 헤더에 `Wrap`을 넣으려고 `PageHead`를 직접 그리던 억제는 없애면 됩니다.
- **`OverviewPage` `hero`**: 첫 화면 밴드입니다(타입 `PageHero` — `{ title: string | string[], text?, primaryAction?, secondaryAction?, media?: { src, alt } }`). 템플릿 맨 위에 화면 너비 밴드(바탕 `accent-soft` · 위아래 64)를 그리고, 밴드 너비 760부터 글 60 : 그림 40으로 나란히 놓습니다.
- **히어로 배치**: 글은 아래 본문과 같은 왼쪽 선에 서고, 그림만 오른쪽 화면 끝까지 닿습니다. 760 아래는 그림을 글 아래 16:9로 끝에서 끝까지 쌓습니다.
- **히어로 제목 · 액션**: 제목은 페이지의 h1이고 크기는 디스플레이 스케일(밴드 1024 아래 35/40 · 위 60/60)입니다. 액션은 링크 · press(`HeroAction`)만 [주][보조] 하나씩입니다. `hero`와 `header`(· 헤더 액션 슬롯)는 함께 받지 않습니다(tsc 오류).
- **`header.band: true`**: 목록 · 상세 · 폼 · 개요 템플릿의 헤더 행(상위 링크 · 제목 · 상태 · 설명 · 번호 · 액션)을 템플릿 맨 위 화면 너비 밴드에 얹습니다. 밴드 위아래는 `--sec`, 밴드 안 헤더는 본문과 같은 페이지 너비 · 왼쪽 선입니다. `ListDetailPage`는 받지 않습니다.
- **밴드 세부**: 밴드 안 상위 링크는 둘레 글 색입니다. 숨은 제목(`isHidden` — 불러오는 중)이어도 밴드와 상위 링크는 남습니다. 밴드 색 · 여백 · 글 : 그림 비율 · 쌓는 너비는 타입이 받지 않습니다.
- **`PageHead size="display"` · `header.size: "display"`**: 큰 제목(목록 가운데 제목 · 큰 섹션 제목)입니다. `Container` 너비 1024 위 35/40, 아래 28/36 · 굵기 700입니다. 기본 `size="page"`는 그대로입니다.
- **`DetailPage asideSticky` · `FormPage asideSticky`**: 사이드 영역이 내릴 때 통째로 sticky가 됩니다. 사이드 영역 안에 패널이 여럿이어도 한 덩어리로 sticky가 됩니다. 두 열(`layout="two"`)만 받고, 한 열 `one`은 tsc 오류입니다.
- **`asideSticky` 조건**: 두 열일 때만 따라옵니다(사이드 영역 320 · 256은 부모 너비 800부터, `asideWidth="half"`는 760부터). 위치는 헤더 아래 `--sec`(compact 24 · regular 32 · roomy 40)이고, 한 열에서는 사이드 영역이 본문 아래에 놓입니다.
- **`asideSticky` 높이 기준**: 사이드 영역이 쓸 수 있는 높이(`--kui-screen-h` − 헤더 − 위 틈)보다 길면 sticky가 되지 않습니다. 화면 아래 고정 바가 사이드 영역 아래(주 버튼)를 덮지 않고, 헤더 · 바 · 화면 높이가 바뀌면 다시 측정합니다. 높이 480 아래 화면은 자바스크립트 전에도 sticky가 되지 않습니다(WCAG C34). 사이드 영역 너비는 그대로 `256 | 320 | "half"`입니다.

#### Components

- **`Banner` block 홍보 패널**: `eyebrow`(제목 위 짧은 분류 글 — `--kui-x`) · `actions`(액션 둘까지 — 앞 주 버튼 · 뒤 보조 버튼, `BannerAction`) · `media`(`{ src?, alt, seed?, cover? }` — 끝 영역 그림 16:9)를 받습니다. 새 타입 `BannerMedia`를 내보냅니다.
- **`Banner` 배치**: 배너 너비 641 이상에서 글 3 : 그림 2입니다. 640 아래는 한 열이고, `alt=""`(장식) 그림은 숨기고 뜻 있는 그림은 글 위로 쌓습니다. `actions`와 `href`(배너 전체 링크)는 함께 쓸 수 없습니다(타입으로 막음).
- **`Banner` 바탕**: 컴포넌트가 고릅니다. 액션이 있으면 옅은 패널(`--sel` · 글 `--foreground`)으로 주 버튼이 묻히지 않게 하고, 없으면 지금처럼 `--action`입니다.
- **`Banner` 바뀌는 모양**: 제목이 `--kui-s` → `--kui-t`로 커집니다(밀도를 따라감). 최소 높이가 없고, 패널 밖으로 오버랩된 그림도 없습니다.
- **`Banner` DOM**: block 패널을 너비를 측정하는 영역(`.kui-banner-box`)이 한 겹 감쌉니다. `data-slot="banner"` · `id` · `data-*` · `aria-*`는 그대로 패널 요소에 있습니다.
- **`CardGrid photoRatio`**: 안의 `ProductCard` 세로 이미지 영역 비율을 그리드가 정합니다(`PhotoRatio` · 기본 `"1:1"`). 비율 여섯(1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9) 가운데 하나를 고르고 카드는 모두 따릅니다(`ul`의 `data-photo-ratio`).
- **`ProductCard ratio`**: 그리드 밖 카드만 적습니다. 그리드 안에서 다르게 적으면 그리드가 이기고 개발 중 경고가 납니다.
- **`ProductCard` 세로 이미지 영역**: 사진(`photo`) · 이미지 영역(`media`) 모두 그 비율로 카드 너비를 다 씁니다. 세로로 긴 2:3 · 3:4가 너무 길면 그리드 `size`로 카드 너비를 줄입니다.
- **`ProductCard` 비율 불일치 경고**: 넣은 그림의 비율(안 `Photo`의 `ratio`)이 이미지 영역과 다르면 이미지 영역이 이기고 개발 중 경고가 납니다. 지금까지 16:9 그림이 말없이 1:1이 되던 것이 경고로 보입니다. 가로 variant(`orientation="horizontal"`)은 그대로입니다.
- **`ProductCard` `photo.ratio` 제거 예정(deprecated)**: `ratio`로 옮깁니다. 지금은 `ratio`가 없을 때만 씁니다. 기본은 1:1 그대로라 비율을 적지 않은 화면은 고칠 것이 없습니다. 2:3 표지를 1:1 이미지 영역에 넣던 화면은 `CardGrid photoRatio="2:3"`(그리드 밖은 카드 `ratio="2:3"`)을 고릅니다.
- **`ReloadButton`**: 누르면 지금 주소(질의 · 조각 그대로)의 문서를 다시 엽니다(`window.location.reload()`). 글 「화면 새로고침」(`copy.command.refresh`) · 테두리 스타일은 고정이고, 크기만 `size`(`md` · `sm`)로 고릅니다. 동작이므로 링크(`<a href>` · `TextLink`)로 새로고침을 그리지 않습니다.
- **`CommandResult` `reload: true`**: 다시 해도 소용없는 실패(모르는 거절 · 예상 밖 응답)에 다시 시도와 같은 위치 · 같은 크기(`sm`)로 「화면 새로고침」을 그립니다(`data-slot` `command-reload`). `retry`와 함께 둘 수 없습니다(타입으로 막음).
- **새로고침 옮기기**: 앱이 `action`에 넣던 직접 만든 새로고침 링크 · 버튼은 `reload: true`로 바꿉니다. `usePathname()`으로 만든 주소는 질의를 버려 다른 주소로 가므로 쓰지 않습니다.
- **`StatTiles` 글 값**: `StatTile.value`가 `number | string | null`입니다. 글 값(「플러스」 · 「정상」)은 숫자와 같은 값 영역(`--kui-t` 700 · 본문색)에 그리고, 고정폭 숫자는 숫자 칸에만 겁니다.
- **글 값 규칙**: 단위 · 「전체의 n%」 · `formatValue`가 붙지 않고, `unit`을 주면 타입 오류입니다. 「기한 없음」 같은 보조 글은 `hint`로 넣습니다. 긴 글 값은 낱말 사이에서 줄바꿈하고, 빈 글은 「—」입니다. 문장은 `DetailList`를 씁니다.
- **`StatTiles`로 옮기기**: 숫자 행 밖 `Panel` 제목에 등급을 넣던 화면은 숫자 행 안 한 셀로 옮길 수 있습니다(`{ id: "tier", label: "등급", value: "플러스", hint: "기한 없음" }`).
- **`StickyBar`**: 스스로 `--kui-bottom-h`를 적습니다. 바 앞의 스페이서 div(`data-slot="sticky-bar-space"`)는 제거했고, 저장 바 variant의 띄움도 높이에 들어갑니다. `--kui-float-h`도 `usePageVar`와 같은 장부로 적어 서로 덮어쓰지 않습니다(뜻은 그대로).

#### Tokens & themes

- **`--kui-bottom-h`**: 화면 아래에 고정한 바의 쉬는 높이 합입니다(바 + 띄움 · 화면 키보드 올림은 뺌). `--kui-screen-h`가 그만큼 줄고(`calc(100dvh - var(--kui-bottom-h))`), 문서 끝 여백은 `html { padding-bottom }` 한 곳에 생깁니다(WCAG C43).
- **`--kui-bottom-h` 효과**: 화면 높이 템플릿(`FocusPage` · 오류 페이지 · 목록 옆 상세 · 문서 템플릿 · `AdminFrame`과 사이드 내비게이션)이 바 옆에서 헛 스크롤되거나 아래 끝이 가리던 것이 풀립니다. `scroll-padding-bottom`과 아래 토스트 영역도 `--kui-bottom-h`를 봅니다.
- **디스플레이 스케일 토큰**: `--kui-display-7` · `--kui-display-8` · `--kui-display-9`와 줄 높이 `-lh` · 자간 `-ls`(28/36 · 35/40 · 60/60 — Radix Themes 값)를 더했습니다. 밀도와 상관없는 한 값이고 `tokens.json`의 `display` 그룹에 있습니다.
- **디스플레이 스케일 쓰는 곳**: 히어로 제목 · 배너 eyebrow · 큰 제목뿐입니다. 앱이 이 토큰 · 클래스를 바로 쓰면 컴포지션 린트 `no-raw-font-size`와 `kriedombu-ui check`(앱 CSS도)가 막습니다.
- **`themeToCss(테마, { root, extra })`**: `root`(`<html>`에 맞는 선택자 — `:root` · `html`로 시작)를 주면 라이트 · 다크 값을 루트와 그 아래 스코프 두 형식으로 `kriedombu.theme` 레이어에 냅니다. 페이지마다 프리셋 테마를 고르는 앱에서도 `Scope mode="dark"` · `"light"`와 거기서 연 다이얼로그 · 목록 · 토스트가 그 테마 값을 받습니다.
- **`themeToCss` `extra`**: 역할 밖 앱 값을 모드마다 같은 블록에 넣습니다. 이름 없는 기본 출력은 그대로입니다.
- **새 색 역할 다섯**: 반전 패널 `--inverse` · `--inverse-foreground` · `--inverse-muted` · `--inverse-link` · `--inverse-focus`입니다. 라이트에서 짙고 다크에서 옅으며, 글 · 보조 글 · 링크 대비 4.5, 포커스 3을 지킵니다(프리셋 테마 · 생성한 테마 모두).

#### Functions & hooks

- **`dateText(value, options?)` · `dateRangeText(from, to, options?)`**: `options`(`DateTextOptions`)로 형식을 고릅니다. 숫자 「2026.10.12」(기본 · 그대로) · `style: "monthDay"` 「10월 12일」 · `style: "long"` 「2026년 10월 12일」입니다.
- **요일 · 기준 날**: `weekday: true`면 「10월 12일(월)」입니다. 월일 형식에 `today`(기준 날)를 주면 다른 해일 때만 연도를 붙여 「2027년 1월 4일」입니다. 숫자 형식은 요일 · 기준 날을 받지 않습니다(타입으로 막음).
- **새 함수 `dateTimeText(value, options?)`**: 「2026.12.07 오전 9:05」를 냅니다(시각은 `timeText`와 같은 12시간). 시각이 없는 값은 날짜만 냅니다.
- **날짜 문구**: 요일 낱말 · 형식 글은 `ko.date.weekdays` · `monthDay` · `long` · `withWeekday`에 있습니다. 런타임 ICU 없이 계산하므로 서버와 브라우저가 같은 글을 냅니다.
- **`usePageVar("--kui-bottom-h", ref)`**: 앱의 아래 고정 바(검토 바 등)는 이 한 줄로 높이를 적기만 합니다. 바가 둘이면 합으로 쌓이고 `StickyBar`는 앱 바 위에 섭니다. `PageVar`에 이름 하나를 더했습니다.

#### Commands & agents

- **`kriedombu-ui theme --root 선택자 --extra 이름=값`**: `themeToCss`의 `root` · `extra`를 명령에서 줍니다.

### Fixes

- **날짜 글 함수**: 시각이 든 ISO(「2026-12-07T00:05:00Z」 · 「…+09:00」 · 「2026-12-07T09:05」)를 빈 글로 내던 것을 고쳤습니다. 시간대가 붙은 값은 서울 시각(+09:00)으로 바꿉니다. `timeText`도 시각이 든 날짜 값을 받습니다.
- **이름 테마의 라이트 스코프**: 조상 다크 꼴에 `:not([data-theme="light"])`를 걸어, 다크 페이지 안 `Scope mode="light"`가 라이트로 나옵니다.

### Lint & checks

컴포지션 린트 규칙이 아홉에서 열넷으로 늘었습니다. 앱에서 새 실패가 날 수 있고, 메시지가 대신 쓸 컴포넌트를 가리킵니다. 정말 예외인 위치는 그 줄 위에 `kui-allow 규칙: 이유`를 적습니다(`kriedombu-ui check`가 억제 목록으로 집계).

- **`no-page-skeleton`**: 네이티브 `<h1>`을 잡습니다. 페이지 제목은 페이지 템플릿의 `header.title` · `OverviewPage hero.title` · `DocumentPage bar.title`이 그립니다(보이지 않는 제목은 `header.isHidden`).
- **`no-raw-font-size`**: 함수 형식 글 크기(`text-[clamp(…)]` · `text-[calc(…)]` · `text-[length:min(…)]`), 네이티브 요소 `style.fontSize`, 하드코딩 줄 높이 · 자간(`leading-*` · `tracking-*` · `style.lineHeight` · `style.letterSpacing`)을 잡습니다. 타이포그래피 스케일과 그 짝(`text-(length:--kui-t)` · `leading-(--kui-t-lh)` · `var(--kui-…)`)은 됩니다.
- **`no-arbitrary-width`**: 임의 열 너비 `grid-cols-[…]`을 잡습니다. 열은 `CardGrid` · `Columns` · `Split` · `SplitPane` · 템플릿의 사이드 영역 너비로 정합니다.
- **새 규칙 `no-hand-grid`**: 네이티브 요소의 열 수 class(`grid-cols-N`)를 잡습니다. 카드 행은 `CardGrid`, 영역 나눔은 `Columns` · `Split` · `SplitPane`을 씁니다.
- **새 규칙 `no-hand-sticky`**: 네이티브 요소의 `sticky` class · `style.position: "sticky"`를 잡습니다. 사이드 영역은 `DetailPage` · `FormPage` `asideSticky`, 하단 바는 `StickyBar`, 헤더는 셸 템플릿이 맡습니다.
- **새 규칙 `no-hand-link`**: 네이티브 `<a>` · `next/link` · `AppLink`에 링크 스타일(`text-link` · `underline`)을 주면 잡습니다. `TextLink`를 씁니다.
- **새 규칙 `no-hand-date`**: 직접 계산한 날짜 · 시각 글(`getMonth() + 1` · `get…()` 둘 이상 이어 붙임 · 「`${m}월 ${d}일`」 · `replaceAll("-", ".")`)을 잡습니다. `dateText` · `dateRangeText` · `dateTimeText` · `timeText`를 씁니다. 잡는 패턴은 닫은 목록 `HAND_DATE_PATHS`이고, 버전 번호 · 개수 글 · 하이픈 공백 같은 비슷한 패턴은 걸지 않습니다(`HAND_DATE_CLEAN`).
- **새 규칙 `no-stat-panel`**: 내용 없는 `Panel`의 `title`에 값(「등급 — 플러스」 · 「12건」)을 넣으면 잡습니다. `StatTiles`(글 값) · `DetailList`를 씁니다.
- **렌더 검사 ⑧ 상품 사진 비율**: `kriedombu-ui render` · `checkRender`가 한 페이지에 보이는 세로 상품 카드의 이미지 영역 비율이 둘 이상이면 위반으로 봅니다. 보고에 `photoRatios`(비율 → 카드 수)를 더했습니다.
- **렌더 검사 ⑦ 액션 바 아이콘 섞임**: 한 줄에 아이콘 있는 액션과 없는 액션이 섞이면 위반입니다.
- **`kriedombu-ui check` 테마 루트**: `<html>`에만 묶인 테마 블록(색 역할을 `:root[data-theme="dark"]` · `html.dark`에만 적은 규칙)을 실패로 봅니다. `themeToCss`의 `root`로 만들면 됩니다. 예외는 `kui-allow theme-root: 이유`입니다.

### Migration

**`SummaryPanel isSticky` → `asideSticky`**

```tsx
// 전
<FormPage aside={<SummaryPanel title="결제 금액" isSticky>…</SummaryPanel>}>
// 뒤
<FormPage asideSticky aside={<SummaryPanel title="결제 금액">…</SummaryPanel>}>
```

- `Split`을 바로 써서 사이드 영역을 직접 구성했다면 `DetailPage aside` · `asideSticky`로 옮깁니다. 사이드 영역에 직접 `sticky` · `lg:sticky`를 걸던 우회(`top: calc(var(--kui-header-h) + 2rem)` 같은)는 없앱니다.
- 앱 CSS에서 `--kui-screen-h`를 오버라이드하거나 `body`에 아래 여백을 두던 우회는 없애고 `usePageVar("--kui-bottom-h", ref)`로 바꿉니다(두 번 셉니다). 오버라이드하지 않았다면 고칠 것이 없습니다.
- `kui-allow no-page-skeleton`으로 직접 그리던 웹 헤더(검색 필드 · 계정 · 주요 액션 · 드로어 추가 항목)와 푸터(로고 · 여러 열)는 `SiteFrame` 데이터로 옮깁니다.
- `kui-allow no-page-skeleton`으로 직접 짜던 어드민 셸(`Shell` · `SideNavRoot` · `SideNav` · `main` + 사용자 메뉴 파일)은 `AdminFrame` 데이터로 옮깁니다.
- 직접 그리던 상세 헤더(상태 변경 메뉴 · 삭제 · 역할 변경 · 비활성화)는 `DetailPage`의 `header` · `secondaryActions`로 옮깁니다. 확인 다이얼로그는 앱이 `ConfirmDialog isOpen` · `returnFocus`로 엽니다.
- `kui-allow no-page-skeleton`(밴드 안 `Container`) · `kui-allow no-arbitrary-width`(히어로 글 영역 · 그림 영역 퍼센트 너비)로 그리던 전체 너비 밴드 · 히어로는 `hero` · `header.band`로 옮깁니다. 앱 색 변수(`--band` 등)로 칠하던 밴드 바탕은 없앱니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.4.1...v0.5.0

## [0.4.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.4.1) — 2026-12-07

Claude Code 훅(`hook lint` · `hook stop`)이 맥 한글 폴더 아래 앱에서도 돌고, `hook stop`이 띄우는 빌드에 환경 변수를 넘길 수 있습니다. API는 더하기만 했고 앱에서 고칠 것 없음.

출시 2026-12-07 · 패치 버전(고침)

### Features

#### Commands & agents

- **`"kriedombu-ui".render.env`**: package.json의 이 필드(이름 → 글)를 `hook stop`이 띄우는 `next build` · `next start`에 함께 전달합니다. 예: `{ "NEXT_PUBLIC_REVIEW": "1" }`.
- **로그인 뒤 화면 검사**: 검토 · 테스트 빌드에서만 로그인을 여는 앱은 `render.env`에 그 환경을 적으면 setup 모듈(`render.setup`)이 로그인한 뒤 화면을 검사합니다. 전에는 일반 빌드라 로그인하지 못해 끝낼 때마다 「재지 못함」으로 막았습니다.
- **`render.env` 검사**: 값이 글이 아니거나 이름이 환경 변수 형식이 아니면 막습니다. 이미 떠 있는 `next dev`는 그 서버를 그대로 씁니다.

### Fixes

- **`hook lint` · `hook stop` 한글 경로**: 프로젝트 폴더(`CLAUDE_PROJECT_DIR` · 입력 cwd)와 고친 파일 경로를 디스크 표기로 바꿔 씁니다. 맥은 한글 이름을 NFD(자모 분해)로 두는데 Claude Code는 NFC로 전달해, `hook stop`의 next build가 React를 중복으로 로드해 「reading 'useContext'」로 깨지고 `hook lint`는 조용히 건너뛰었습니다.
- **`check` · `copies` 한글 경로**: `check` 인자와 중복 설치 검사(`copies`)의 앱 폴더도 같은 방식으로 읽습니다.
- **next build 실패 기록**: 실패하면 전체 출력을 임시 폴더 `kriedombu-ui/next-build-<폴더 해시>.log`에 남기고 그 경로를 실패 줄에 적습니다.
- **앱 우회 정리**: Stop 명령에서 `CLAUDE_PROJECT_DIR`을 `process.cwd()`로 바꿔 전달하던 우회는 없애도 됩니다(README의 훅 설정 그대로).

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.4.0...v0.4.1

## [0.4.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.4.0) — 2026-12-07

상위 화면 이동을 `header.parentLink` 하나로 모았고, 렌더 검사가 로그인 뒤 화면을 검사할 수 있으며, `StatusTabs`에 한 줄 variant가 생겼습니다. `header.back` · `PageHead back`은 제거 예정(deprecated)이니 `parentLink`로 옮깁니다. `StatusTabs` · `DocumentPage` 뒤로 버튼의 모양이 바뀌어, 스크린샷 비교 기준을 둔 앱은 다시 찍습니다.

출시 2026-12-07 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Features

#### Templates

- **`header.parentLink` · `PageHead parentLink`**: `{ href, label }`를 주면 제목 위 자기 줄에 상위 화면 링크를 그립니다. 웹 셸에서 너비와 상관없이 같은 형태이고, 인쇄에서는 빠집니다. 상위 이동은 맥락마다 하나이고 제목은 늘 내용 시작선에 섭니다.
- **`AdminFrame`의 상위 이동**: 상단 바에 현재 위치가 있으므로 `parentLink`를 넘기지 않습니다. 대신 `SetCrumb parentHref`로 바로 위 항목 주소(온 목록의 조건)를 바꿉니다.
- **`header.back` · `PageHead back` 제거 예정(deprecated)**: 지금은 `parentLink`와 같은 위치에 그립니다. `parentLink`로 옮깁니다. `DocumentPage` 앱 바의 뒤로는 그대로입니다.

#### Components

- **`StatusTabs wrap={false}`**: 줄을 바꾸지 않고, 넘치면 칩 행이 제 안에서 가로로 스크롤합니다. 높이가 정해진 바(검토 바 · 좁은 헤더 행)에 씁니다.
- **한 줄 variant 포커스**: 칩 포커스 테두리가 스크롤 영역에 잘리지 않게 둘레를 둡니다. Tab으로 옮기면 가려진 칩이 보이는 위치로 밀립니다. 기본(`wrap` 생략 · `true`)은 그대로 줄바꿈입니다.
- **`wrap={false}`로 옮기기**: 바에서 줄지 않게 `shrink-0`으로 감쌌던 앱 요소는 `wrap={false}`로 바꿀 수 있습니다.

#### Commands & agents

- **`kriedombu-ui render <주소…> --setup <모듈>`**: 검사 전에 setup 모듈(앱 폴더 기준 경로)의 `export default async (page, { baseURL }) => …`를 한 번 호출합니다. 같은 브라우저 컨텍스트이라 로그인 쿠키 · 저장소가 이어집니다.
- **`hook stop`의 `render.setup`**: package.json `"kriedombu-ui".render.setup`을 같은 방식으로 전달합니다. setup 모듈이 없거나 실패하면 통과가 아니라 「재지 못함」으로 다룹니다.
- **render paths 복원**: 로그인 뒤 화면을 render paths에서 빼 두었던 앱은 setup 모듈을 적고 다시 넣을 수 있습니다.

### Fixes

- **뒤로 버튼 정렬**: `PageHead` 뒤로와 `DocumentPage` 위 줄 뒤로의 시작 방향 음수 마진을 없앴습니다. 버튼 상자가 다른 컨트롤처럼 줄 시작 끝선에서 시작합니다. 패널 아래 헤더(상세 · 등록 화면)에서 화살표만 패널 안 글줄보다 튀어나와 보이던 것을 고쳤습니다. 앱에서 고칠 것 없음.
- **`DocumentPage` 앱 바 뒤로**: 너비와 상관없이 왼쪽 화살표 아이콘 버튼 하나(`BackButton iconOnly` — 화살표 20 · 버튼은 밀도 높이 32/40/48 · 제목과 사이 12/16)입니다. 이름과 툴팁은 상위 화면 이름(`bar.back.label`)입니다. 템플릿 너비 480 이상에서 「화살표 + 글」로 바꾸던 두 벌은 없앴습니다.
- **`DocumentPage` 테스트**: 뒤로를 글 「‹ 목록」으로 찾던 테스트는 이름(역할 link · 상위 화면 이름)으로 찾습니다.
- **`BackButton iconOnly` 아이콘**: 꺾쇠에서 왼쪽 화살표(`ArrowLeft` 20)로 바뀌었습니다. 글 붙은 뒤로(`PageHead parentLink`)는 꺾쇠 그대로입니다.
- **뒤로 가기 뒤 내비게이션 진행 바**: 주소가 바뀐 바로 뒤에 뒤로 가면 진행 바가 15초 남던 결함을 고쳤습니다(리눅스 firefox · webkit). React의 `useState`가 버려진 렌더와 견줘 바깥 갱신을 삼킬 수 있어서였습니다(React #14852 · #22445).
- **상태 14곳을 `useReducer`로**: 렌더 중에도, 이벤트 · 효과에서도 바꾸는 상태를 같은 패턴으로 옮겼습니다 — `NavProgress` · `UndoList` · `useInstantSearch` · `ComboBox` · `FilterChips` · `FilterDrawer` · `AddressFields` · `AmountInput` · 날짜 · 시각 세그먼트 · `FormDialog` · `PhotoManager`. API는 그대로이고 앱에서 고칠 것 없음.
- **`StatusTabs` 지금 탭 모양**: 바탕 `accent-soft` · 테두리 `accent` · 굵기 600으로 바꿨습니다(전에는 회색 중립). 선택한 채 올리면 `accent-soft-hover`이고, 강제 색상 모드는 그대로(Highlight 2px)입니다.
- **`StatusTabs` 칩 높이**: 32 → 24로 얇아졌습니다(`FilterChips`와 같음 · 밀도와 상관없음 · WCAG 2.5.8 24 이상). 통계 툴바의 단위 칩도 24입니다. 스크린샷 비교 기준을 둔 앱은 다시 찍습니다.

### Lint & checks

- **`no-hand-surface` 그림자**: 테마 그림자(`shadow-surface` · `shadow-field` · `shadow-overlay`)와 앱이 `@theme`에 더한 그림자 이름을 그림자로 셉니다. 색 역할과 이름이 겹쳐도(`surface`) 그림자입니다. 그림자 색(`shadow-separator` · `shadow-red-500/20` · `shadow-[#000]`)과 `shadow-none`은 세지 않습니다.
- **`no-hand-surface` ring**: `ring` · `ring-1` · `inset-ring`을 테두리 너비로 셉니다. 너비 0(`ring-0` · `border-0`)은 세지 않습니다. 앱에서 새로 잡히는 직접 만든 카드는 `Panel` 등 서피스 컴포넌트로 바꿉니다.
- **같은 판정 공유**: 컴포지션 측정 스크립트와 `kriedombu-ui check`도 같은 판정을 씁니다. `kui-names.json`에 `shadows`를 더했습니다.
- **렌더 검사 ⑥ 상위 이동 둘**: 보이는 현재 위치(브레드크럼)와 헤더 상위 링크가 함께 있으면 위반입니다.
- **렌더 검사 주 버튼 세기**: `kriedombu-ui/testing` `checkRender` · `kriedombu-ui render` · `hook stop`이 스크롤 영역이 잘라 낸 주 버튼을 세지 않습니다. `Rail itemSize="full"` 배너처럼 항목을 모두 DOM에 두는 컴포넌트에서 화면에 보이는 장의 주 버튼만 셉니다(일부라도 보이면 셈). 문서를 내려야 보이는 버튼은 그대로 셉니다. Rail 배너 때문에 알려진 위반 목록에 넣은 항목은 없애도 됩니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.3.0...v0.4.0

## [0.3.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.3.0) — 2026-12-05

템플릿 단계(셸 템플릿 셋 · 페이지 템플릿 일곱)과 앱으로 내보내는 컴포지션 검사(ESLint 규칙 · 렌더 검사 · 명령 · Claude Code 훅), 에이전트용 매니페스트 · 예제 페이지가 생겼습니다. 앱이 할 일이 셋 있습니다. `kriedombu-ui/next`를 쓰면 Next를 16.5.0으로 올리고, 페이지 레이아웃을 직접 그렸다면 새 린트 `no-page-skeleton`의 실패를 템플릿으로 옮기며, `Alert` 밖에 따로 둔 `AlertActions` · `AlertList`에는 배치 컴포넌트 gap으로 위 간격을 줍니다.

출시 2026-12-05 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Features

#### Templates

- **셸 템플릿 셋**: `SiteFrame`(헤더 → 본문 → 푸터) · `AdminFrame`(사이드 내비게이션 → 상단 바 → 본문) · `PlainFrame`(본문만)입니다. 앱 레이아웃에 하나를 두고, `main id="main"`은 템플릿이 그립니다.
- **페이지 템플릿 일곱**: `ListPage`(+ `ListPageFilterToggle`) · `DetailPage` · `FormPage` · `OverviewPage` · `ListDetailPage` · `DocumentPage` · `FocusPage`입니다. 영역 순서가 곧 랜드마크 · Tab 순서이고, 불러오는 중은 `loading`, 헤더 아래 얼럿은 `notice`입니다.
- **닫힌 영역 · 너비**: 영역 이름은 템플릿이 정하고, 너비는 열거형만 받습니다(`PageWidth` page · wide · full · 사이드 영역 256 · 320 · half · 폼 `layout` two · one).
- **액션 슬롯은 데이터**: `primaryAction` · `secondaryActions`는 `LinkAction` · `PressAction` · `SubmitAction` · 보조 슬롯의 `PrintAction`만 받고, 템플릿이 kui 버튼을 그립니다.
- **템플릿 선택 안내**: README 「템플릿 선택」 표와 데모 앱 `/guide`(예제 페이지 링크)에 적었습니다.
- **`DocumentPage` 위 줄 뒤로**: 작은 글 링크에서 `BackButton`으로 바꿨습니다. 같은 줄 맨 앞이고, 템플릿 너비 480 이상은 화살표 + 글, 좁으면 화살표만입니다.

#### Components

- **`BackButton iconOnly`**: 글을 숨기고 화살표만 그립니다. 이름(`label`)은 스크린 리더 이름과 툴팁으로 남습니다. 앱 바 형태 위 줄이 좁을 때 씁니다.
- **`PageHead` 뒤로 정렬**: 화살표를 본문 시작 끝선에 맞췄습니다(버튼 안쪽 여백만큼 음수 마진 · 누르는 면적 그대로).
- **`Photo ratio="fill"`**: 비율 없이 부모 영역(너비 · 높이)을 채웁니다. 부모에 높이가 있어야 하고(그리드 셀 · 늘인 flex 영역 · `inset-block: 0` 등), 높이가 0이면 개발 중 경고가 납니다.
- **`Photo radius="none"`**: 영역 끝까지 닿는 그림의 radius를 뺍니다. 기본 `photo`는 지금 모양 그대로이고, 색 · 안쪽 여백 · 자리 표시자 모양은 열지 않습니다.
- **`ProductCard` 배지 위치**: 배지를 사진 위에 겹치는 것은 세로 variant `photo`일 때만입니다. `media`와 가로 variant(`orientation="horizontal"`)은 그림 밖 값 영역의 값 다음 줄에 놓아, 그림 위 표지 제목을 가리지 않습니다.
- **`NavDrawer` 현재 항목**: `aria-current="page"` 항목을 `SideNav`의 지금 위치와 같은 형태(바탕 `nav-active` · 글 · 아이콘 `accent-soft-foreground` · 시작 방향 2px `accent` 밴드 · 굵은 글)로 그립니다. 이전 형태는 검색 필드 · 입력 칸과 같아 보였습니다.
- **간격 열거형 `LayoutGap`**: `none` 0 · `tight` 8 · `item` --kui-k · `card` --kui-card-p · `section` --kui-sec입니다. `Stack gap`(none · tight 추가) · `Row gap`(none · card · section 추가) · `Columns gap`(새 prop)이 같은 값을 받습니다. `StackGap`은 같은 타입으로 남습니다.
- **접힘 임계값 `CollapseBelow`**: 480 · 560 · 640 · 760 · 800이고, 화면이 아니라 부모 너비입니다. `Row collapseBelow`(새 prop — 좁으면 세로로 쌓고 꽉 채움) · `Columns collapseBelow`(새 prop — 없으면 kind의 640 · 560 · 760 그대로)가 받습니다.
- **서피스 안 평평해짐**: 서피스 안에 놓인 패널(Panel 계열) · 얼럿 · 빈 화면 · 오류 덩어리는 스스로 테두리 · 그림자를 뺍니다(바탕과 여백은 그대로). 새 캐스케이드 레이어 `kriedombu.context`를 `layers.css`에 더했고, 앱은 그대로 `kriedombu-ui/layers.css`를 맨 앞에 import하면 됩니다.
- **패널 안 빈 화면**: 패널 안에서는 `EmptyState variant="line"`을 씁니다.
- **바깥 여백 없음**: 컴포넌트는 바깥 여백을 내지 않습니다. `AlertActions` · `AlertList`의 위 간격 8은 이제 부모 `Alert`가 줍니다. `Alert` 밖에 따로 둔 경우는 위 여백이 없어지므로 배치 컴포넌트 gap으로 줍니다.

#### Tokens & themes

- **너비 토큰 넷**: `--kui-focus-max` 400 · `--kui-phone-max` 480 · `--kui-column-max` 560 · `--kui-panel-w` 400을 더했습니다(`tokens.json`에도 있음).

#### Commands & agents

- **명령 `kriedombu-ui check [폴더…]`**: 컴포넌트 오버라이드 · 억제 목록 · Pretendard 버전을 봅니다.
- **명령 `kriedombu-ui render <주소…>`**: 띄운 앱의 페이지를 렌더 검사로 검사합니다.
- **명령 `kriedombu-ui hook lint | stop`**: Claude Code 훅입니다. 샘플 설정은 `kriedombu-ui/claude-settings.json`(편집 뒤 린트 · 끝낼 때 검사)입니다.
- **`hook stop`이 이 앱만 검사**: 떠 있는 이 앱의 `next dev`(`.next/dev/lock`)를 쓰고, 없으면 `next build` 뒤 빈 포트에 `next start`를 띄워 검사하고 끕니다. 빌드가 실패하면 끝내지 못합니다.
- **`render.baseURL` 더 쓰지 않음**: 그 주소에 떠 있는 서버가 이 앱인지 알 수 없어서입니다. 검사하지 못한 render는 한 번 막고, `stop_hook_active`면 막지 않습니다.
- **매니페스트 `dist/manifest/`**: 컴포넌트마다 `components/<이름>.json`(사용할 때 · 속성 · 컴파일한 코드 예 셋 · `layer` · `allowedIn` · `mustNotContain` · `replaces`)과 목차 `index.json`(그룹 · 단계 · 예제 페이지)을 포함합니다. 형식은 Storybook 컴포넌트 매니페스트 + react-docgen 속성 형식 + 컴포지션 필드이고, 계약에서 만들며 직접 고치지 않습니다.
- **예제 페이지 `dist/golden/<slug>.tsx`**: 템플릿 10마다 하나입니다(셸 템플릿은 앱 레이아웃 형태 · 페이지 템플릿은 전체 페이지). 패키지 이름으로만 import하므로 앱에 그대로 옮겨 쓸 수 있습니다.
- **`dist/manifest/AGENTS.md`**: 앱 루트 AGENTS.md 샘플입니다(읽을 경로와 끝내기 전 검사 명령만). README가 가리킵니다.

### Fixes

- **피어 의존성 `next`**: 테스트한 Next를 `16.4.5` → `16.5.0`으로 올렸습니다. 12월 15일 보안 패치가 16.5.x 줄에만 들어갑니다. `kriedombu-ui/next`(NextRouter · BackForwardRefresh 등)를 쓰는 앱은 Next를 16.5.0으로 함께 올립니다. README · `/guide` 설치 줄의 `next@` 버전도 바꿨습니다.
- **피어 의존성 `pretendard` 1.3.9**: 앱이 글꼴 파일을 `next/font/local`로 로드합니다(README 참고). 이미 적은 앱은 그대로입니다.
- **문서 코드 예**: README · `/guide`의 예시가 앱 린트(eslint-config-next + `kuiLint`)를 그대로 통과합니다. `postcss.config.mjs` · `eslint.config.mjs` 예시는 이름을 붙여 내보내고(`import/no-anonymous-default-export` 경고 방지), 레이아웃 예시는 템플릿 밖 페이지 레이아웃 대신 `NavDrawer` · `NavDrawerRow`를 보입니다. 매니페스트 코드 예도 next 규칙까지 거칩니다.
- **`NextNavLocation`**: 질의(`useSearchParams`)를 제 Suspense 경계 안에서 읽습니다. 예제 페이지 셸을 정적으로 미리 그리는 앱에 옮겨도 `next build`가 통과합니다. 질의 붙은 메뉴의 지금 표시는 하이드레이션 후에 켜집니다.
- **`BackForwardRefresh` · `useListQuery` 경계**: `BackForwardRefresh`도 제 경계를 둡니다. `useListQuery`는 훅이라 JSDoc에 경계를 적었습니다.
- **`BackForwardRefresh` · `ScrollTop` 뒤로 · 앞으로 감지**: popstate를 듣는 순서와 상관없이 알아챕니다. 전에는 Next 라우터가 먼저 들으면 캐시에 없던 앞으로에도 새로고침을 한 번 더 호출했고(서버 요청 두 번), `ScrollTop`은 표시가 남아 다음 링크 이동이 맨 위로 가지 않았습니다.
- **`Tooltip` Esc**: 포커스로 미뤄 둔 열기를 닫힘(포커스 떠남 · Esc · 클릭)이 취소합니다. Esc로 닫은 뒤 툴팁이 다시 뜨던 결함을 고쳤고, 뜨기 전에 누른 Esc도 열기를 취소합니다.
- **`Tooltip` 스크롤 뒤 다시 열기**: 키보드 포커스로 연 툴팁이 스크롤로 닫혀도, 포커스가 그대로이고 버튼이 화면 안이면 스크롤이 지난 뒤 다시 엽니다. 느린 기기에서 닫힌 채 남던 것을 고쳤습니다. 마우스로 연 툴팁과 화면 밖으로 굴린 버튼은 전처럼 닫힙니다.
- **`NavProgress` 뒤로 가기**: 링크를 누른 뒤 주소가 바뀌고 그 그림이 그려지기 전에 뒤로 가면 내비게이션 진행 바가 15초 돌았습니다. 이제 뒤로 · 앞으로 가기(popstate)가 오면 누른 이동을 취소합니다.
- **`ScrollTop` 해시 뒤로 가기**: 경로가 바뀌지 않는 뒤로 가기 뒤에 다음 링크 이동이 맨 위로 가지 않던 것을 고쳤습니다. 뒤로 · 앞으로 표시는 닿은 경로와 그린 경로가 같을 때만 씁니다.
- **ResizeObserver 오류**: 크기를 측정하는 컴포넌트가 알림을 받은 그 시점이 아니라 다음 프레임에서 다시 측정합니다. 느린 리눅스 웹킷에서 다이얼로그를 열 때 「ResizeObserver loop completed with undelivered notifications」 오류가 나던 것을 막습니다. 크기 변화를 한 프레임(약 16ms) 늦게 따라갑니다.
- **ResizeObserver 대상**: `ButtonGroup`(쌓기) · `SummaryPanel` · `Disclosure`(좁은 너비 접기) · `LinkCard` · `TextLink` · `Truncate`(잘림 툴팁) · `SplitPane` · `Rail` · 차트 너비 · 셀렉트 잘림 · `useWidth` · 페이지 변수(`--kui-header-h` · `--kui-float-h` · `--kui-top-h`) · `StickyBar` · 다이얼로그 본문 스크롤 표시 · 드로어(너비가 넓어지면 닫힘)입니다.
- **`TimeField` 오전/오후**: 세그먼트 글을 react-aria가 브라우저 `Intl`로 만든 글 대신 시스템 문구로 그립니다. 「AM · PM」을 내는 브라우저 빌드에서 서버 HTML(「오후」)과 첫 렌더(「PM」)가 달라 hydration 오류(React #418)가 나고 값이 12시간 어긋나던 것을 고쳤습니다.
- **`TimeField` 문구**: 오전/오후 세그먼트의 글 · 읽는 글(aria-valuetext)과 시 세그먼트의 읽는 글(「오후 2시」 · 「14시」)을 `copy.time`(`am` · `pm` · 새 `hourUnit`)으로 만듭니다. `CopyProvider`로 문구를 덮어 쓰는 앱은 `time.hourUnit`을 함께 줄 수 있습니다.
- **`TimeField` 입력**: 오전/오후 세그먼트에 친 글자(「오」 — 한글 입력기 조합 포함)를 시스템 글과 먼저 맞춥니다. 브라우저와 상관없이 같은 동작입니다.

### Lint & checks

새 린트 규칙과 검사를 앱으로 내보냅니다. 앱에서 새 실패가 날 수 있고, 메시지마다 대신 쓸 kui 이름이 있습니다. `eslint-disable`은 효과가 없고(noInlineConfig), 꼭 억제할 위치는 `kui-allow 규칙: 이유` 하나로 적습니다.

- **`kriedombu-ui/eslint`**: flat config `kuiLint`(앱 `eslint.config.mjs` 끝에 `...kuiLint`)와 플러그인 `kuiPlugin`입니다.
- **규칙 여덟**: `no-heroui-import`(HeroUI를 바로 import하지 않음) · `no-restyle`(kui 컴포넌트에 className · style) · `no-raw-colors`(테마 역할 밖 색) · `no-arbitrary-width`(임의 너비) · `no-raw-font-size`(하드코딩 글 크기 — PageHead · SectionHead · Prose · `--kui-t/s/b/x`) · `no-hand-surface`(직접 만든 카드 · 칩) · `no-suppression`(억제 주석) · `no-runtime-date-format`(런타임 ICU 날짜 · 시각 글 — `dateText` · `timeText`)입니다.
- **아홉째 규칙 `no-page-skeleton`**: 템플릿 밖에서 `main` · `Shell` · `StickyHeader` · `SideNav.Root`(`SideNavRoot`) · `Container` · `PageHead`를 그리면 쓸 템플릿 이름과 템플릿 선택 안내를 알립니다. 이 컴포넌트로 페이지 레이아웃을 직접 그린 앱은 실패가 됩니다. 템플릿으로 옮기거나 그 위치에 `kui-allow no-page-skeleton: 이유`를 적습니다.
- **`no-runtime-date-format` 범위**: 런타임 ICU 날짜 · 시각 길을 닫은 목록으로 봅니다 — `Intl.DateTimeFormat` · `RelativeTimeFormat` · `DurationFormat` · `DisplayNames`(dateTimeField) · `toLocaleDateString` · `toLocaleTimeString` · Date · Temporal의 `toLocaleString`(날짜임이 보일 때만) · `DateFormatter` · `useDateFormatter` · 글 없는 `DateSegment`. 전에 놓치던 패턴을 새로 잡습니다.
- **`no-runtime-date-format` `<DateSegment />`**: 글 없이 닫힌 `<DateSegment />`도 잡습니다. react-aria의 런타임 `Intl` 글을 그대로 그리는 패턴입니다.
- **`kriedombu-ui/testing` `checkRender(page, options)`**: 그려진 페이지에서 서피스 안 서피스 0 · 주요 액션(primary) 한 영역에 2개까지(열린 다이얼로그는 따로) · 서피스 radius 값 한 가지 · Pretendard를 로드했고 body 첫 글꼴인지를 봅니다. Playwright의 Page · Frame을 그대로 받습니다.
- **서피스 겹침 허용 짝**: 목록 하나(`NESTING_ALLOWED_PAIRS` — 지금 0)를 렌더 검사(`checkRender`)와 매니페스트 `allowedIn`이 함께 읽습니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.2.1...v0.3.0

## [0.1.2](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.1.2) — 2026-12-03

0.1 줄 유지 버전입니다. 0.2.1과 같은 고침 — 서버와 브라우저의 ICU 버전이 달라 날짜 · 시각 입력 칸의 첫 렌더가 깨지던 것 — 을 0.1 줄에 옮겼습니다. 겉모양과 API는 그대로이고 앱에서 고칠 것 없음. 테스트한 Node는 26.13.1입니다.

출시 2026-12-03 · 패치 버전(고침)

### Fixes

- **`DateField` · `TimeField` · `DateRange` 첫 렌더**: 서버와 브라우저의 ICU 버전이 달라도 hydration 오류(React #418)가 나지 않습니다. CLDR 49(ICU 79 — Homebrew Node 26 등)가 한국어 숫자 날짜를 `2026/11/25`로 바꿔, 서버 HTML과 브라우저(CLDR 48)의 첫 렌더가 달랐습니다.
- **세그먼트 사이 글**: 런타임 ICU에 맡기지 않습니다. 날짜는 점 하나(`2026.11.25`), 시각은 `오전 9:05`이고 겉모양은 그대로입니다.
- **`timeText`**: ICU 없이 같은 글(`오전 9:05`)을 만듭니다.
- **테스트한 Node**: 26.13.1로 올렸습니다(engines `>=26.13.1 <27`). Node 24는 이 버전부터 테스트하지 않으며, 버전이 다르면 pnpm은 경고만 냅니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.1.1...v0.1.2

## [0.2.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.2.1) — 2026-12-03

서버와 브라우저의 ICU 버전이 달라 날짜 · 시각 입력 칸의 첫 렌더가 깨지던 것을 고쳤습니다. 겉모양과 API는 그대로이고 앱에서 고칠 것 없음. 테스트한 Node는 26.13.1입니다.

출시 2026-12-03 · 패치 버전(고침)

### Fixes

- **`DateField` · `TimeField` · `DateRange` 첫 렌더**: 서버와 브라우저의 ICU 버전이 달라도 hydration 오류(React #418)가 나지 않습니다. CLDR 49(ICU 79 — Homebrew Node 26 등)가 한국어 숫자 날짜를 `2026/11/25`로 바꿔, 서버 HTML과 브라우저(CLDR 48)의 첫 렌더가 달랐습니다.
- **세그먼트 사이 글**: 런타임 ICU에 맡기지 않습니다. 날짜는 점 하나(`2026.11.25`), 시각은 `오전 9:05`이고 겉모양은 그대로입니다.
- **`timeText`**: ICU 없이 같은 글(`오전 9:05`)을 만듭니다.
- **테스트한 Node**: 26.13.1로 올렸습니다(engines `>=26.13.1 <27`). Node 24는 이 버전부터 테스트하지 않으며, 버전이 다르면 pnpm은 경고만 냅니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.2.0...v0.2.1

## [0.2.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.2.0) — 2026-12-02

`Photo`에 비율 넷과 자리 표시자 둘이, `LinkCard` · `ProductCard`에 이미지 영역 · 위 글 · 가로 variant가, `Rail`에 항목 너비와 앞뒤 화살표가, `Drawer`에 위에서 여는 위치가 생겼습니다. 기존 값과 기본 모양은 그대로이고 앱에서 고칠 것 없음.

출시 2026-12-02 · 마이너 버전(기능) — 0.x에서는 마이너 버전이 호환되지 않는 변경을 담을 수 있음

### Features

#### Components

- **`Photo` · `AspectRatio` · `Gallery` `ratio`**: `2:3` · `3:4` · `4:3` · `16:9`를 더했습니다. 상품 사진은 지금처럼 `1:1` · `4:5`입니다.
- **`Photo placeholder="tone"`**: 사진이 없거나 받지 못하면 시드 색 칸을 그립니다. `seed`(같은 시드는 늘 같은 색 — 없으면 `cover.title` → `alt`)로 색 여섯 가운데 하나를 고르고, `cover={{ title, sub }}`로 표지 글을 얹습니다.
- **`Photo placeholder="stripes"`**: 줄무늬 자리 표시자입니다(`fallbackText`는 가운데). 기본 `placeholder="icon"`은 지금 모양 그대로입니다.
- **`LinkCard`(card)**: `media`(이미지 영역 — 세로는 카드 위 끝까지) · `eyebrow`(제목 위 짧은 글) · `orientation="horizontal"`(그림 96 왼쪽 · 글 오른쪽)을 받습니다.
- **`ProductCard` `media`**: `photo` 대신 아무 그림을 넣습니다(둘 가운데 하나). 세로 variant에서는 1:1 이미지 영역을 채웁니다.
- **`ProductCard` `eyebrow` · `description`**: 제목 위 짧은 글과 두 줄 설명을 받습니다.
- **`ProductCard` `orientation="horizontal"`**: 그림 열 96 · 글 열이고, 위는 링크 글, 아래는 값 · 버튼입니다. 두 variant 모두 안쪽 여백으로 둘러쌉니다.
- **`Rail itemSize="sm | md | lg | full"`**: 항목 너비 160(기본 · 지금과 같음) · 200 · 240입니다. `full`은 한 항목이 리스트 너비 전체인 배너입니다(항목 사이 0 · 한 번에 한 항목씩 멈춤 · 점 수 = 항목 수).
- **`Rail controls="sides"`**: 이전 · 다음 버튼을 리스트 양 끝 위에 겹쳐 둡니다(`Gallery` 화살표와 같은 모양). 끝에 닿은 방향의 버튼은 숨기고, 키보드 포커스가 닿으면 보입니다. Tab 순서는 이전 → 다음 → 리스트입니다.
- **`Drawer placement="top"`**: 헤더에서 내려오는 검색 드로어입니다. 너비 100% · 높이는 내용만큼(85dvh까지) · 아래 radius만 둥글게 합니다. 안에 `autoFocus` 입력 칸이 있으면 그 칸이 처음 포커스를 받고, `size`는 쓰지 않습니다.

#### Tokens & themes

- **자리 표시자 색 역할**: `--placeholder-1` … `--placeholder-6` · `--placeholder-n-foreground`를 더했습니다. 프리셋 테마와 `createTheme`으로 생성한 테마 모두 라이트 · 다크에서 같은 값입니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.1.1...v0.2.0

## [0.1.1](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.1.1) — 2026-12-02

첫 버전 뒤에 찾은 결함을 고쳤습니다. `LeaveGuard`의 `navigate`가 선택 속성이 되어, NextRouter 안이라면 루트 레이아웃에 `<LeaveGuard />` 하나만 두면 됩니다. 나머지는 앱에서 고칠 것 없음.

출시 2026-12-02 · 패치 버전(고침)

### Fixes

- **`data-slot` 우선순위**: 호출하는 코드가 전달한 `data-slot`이 컴포넌트 자체 이름보다 앞섭니다. 예를 들어 `CommandResult`의 다시 시도 버튼은 `command-retry`, `ConfirmDialog`의 이름 입력 칸은 `confirm-type`으로 남습니다(전에는 `retry-button` · `field`로 오버라이드되었습니다). 모든 컴포넌트가 같습니다.
- **`RadioGroup` · `Checkbox` · `Switch`**: 보기 행 전체가 누르는 영역입니다(전에는 글 너비만). 겉모양은 그대로입니다.
- **`StickyHeader`**: 헤더가 얇아지거나 되돌아와도 scrollY가 그대로입니다(전에는 브라우저 스크롤 고정이 16쯤 당겼습니다). 겉모양은 그대로입니다.
- **`LeaveGuard` `navigate`**: 선택 속성이 됩니다. NextRouter 안이면 전달하지 않고 루트 레이아웃에 `<LeaveGuard />` 하나를 둡니다. 다이얼로그 없이 `useLeaveGuard`를 쓰면 개발 때 콘솔에 알립니다.
- **루트에 한 번 두는 컴포넌트**: `Toaster` · `LeaveGuard` · `NavProgress`를 README와 `/guide`에 적었습니다.
- **`BackForwardRefresh` 상태 표시**: 뒤로 · 앞으로 이동 뒤 할 일을 하는 동안(0.6초 창 · 호출한 새로고침이 렌더될 때까지) `<html data-kui-back-refresh>`를 켜고 끝나면 끕니다. 화면에는 보이지 않습니다.
- **`BackForwardRefresh` 해시 링크**: 메인 스레드가 밀린 때 해시 링크를 누르면 서버에서 다시 받으며 해시가 사라지던 결함을 고쳤습니다.
- **README 용어**: 설명 글을 업계 용어(시드 색 · 프리셋 테마 · 루트 레이아웃 · 캐스케이드 레이어 · 피어 의존성 · 버전 올리기 등)로 바꿨습니다. 코드 예 · 이름 · 동작은 그대로입니다.

**전체 변경 기록:** https://github.com/Kriedombu/kriedombu-ui/compare/v0.1.0...v0.1.1

## [0.1.0](https://github.com/Kriedombu/kriedombu-ui/releases/tag/v0.1.0) — 2026-12-01

웹(사용자가 보는 화면)과 어드민(관리자가 보는 화면)이 같이 쓰는 디자인 시스템 패키지의 첫 버전입니다. 컴포넌트 · 토큰 · 프리셋 테마 둘 · 진입점 다섯 · 명령 둘을 담았습니다.

출시 2026-12-01 · 첫 버전

### Features

#### Components

- **컴포넌트 페이지 125개**: 원자 · 분자 · 유기체 · 템플릿 · 페이지 단계로 나눈 컴포넌트입니다.
- **진입점**: `kriedombu-ui` · `kriedombu-ui/next` · `kriedombu-ui/app` · `kriedombu-ui/app/next` · `kriedombu-ui/theme`입니다.

#### Tokens & themes

- **토큰**: DTCG 형식으로 포함합니다.
- **프리셋 테마 둘**: 대런 웹 · 대런 어드민입니다.

#### Commands & agents

- **`kriedombu-ui copies` · `kriedombu-ui theme`**: 명령 둘을 포함합니다.

**전체 변경 기록:** 첫 버전
