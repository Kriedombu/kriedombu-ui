# Templates

셸 템플릿 하나를 앱 레이아웃에 두고, 화면마다 페이지 템플릿 하나를 고릅니다.

페이지 레이아웃(`main`, 셸, 헤더, 사이드 내비게이션, `Container`, `PageHead`)는 템플릿 밖에서 그리지 않습니다. 컴포지션 린트 `no-page-skeleton`이 막습니다.

## Shell frames

| 템플릿 | 사용할 때 | 쓰지 않을 때 |
| --- | --- | --- |
| `SiteFrame` | 웹(사용자가 보는 화면)의 셸입니다. 위 밴드 → 헤더(로고, 메뉴, 검색, 도구, 주요 액션, 계정) → 본문 → 푸터(여러 열, 로고 행, 글 행) → 아래 내비게이션 바(`bottomNav` — 좁은 너비만) 순서이고, 슬롯은 데이터로만 받습니다. | 어드민(`AdminFrame`), 메뉴 없는 한 가지 일(`PlainFrame`) |
| `AdminFrame` | 어드민(관리자가 보는 화면)의 셸입니다. 사이드 내비게이션(로고, 메뉴, 사용자 메뉴) → 상단 바 → 본문 순서이고, 좁으면 사이드 내비게이션이 드로어가 됩니다. | 웹(`SiteFrame`) |
| `PlainFrame` | 메뉴 없이 본문만 놓는 셸입니다(로그인, 알림, 오류 페이지). 고정 크기 화면의 아래 줄 · 데모 밴드는 `footer`(`children` · `strip`)로 — 짧은 화면에서도 화면 아래 끝에 섭니다. | 메뉴로 다른 화면에 가야 하는 화면(`SiteFrame`, `AdminFrame`) |

`AdminFrame`이 받는 것:

- `nav`: 사이드 내비게이션 항목. 항목마다 `icon`이 필수입니다.
- `user.items`: 아래 영역의 사용자 메뉴(그룹 배열 — 링크 `href` 또는 press `onPress`)
- `defaultIsRail`, `isRail`, `onRailChange`: 접힘. 쿠키 저장은 앱이 하고, 서버 레이아웃이 읽어 `defaultIsRail`로 넘깁니다.
- `current`: 지금 위치. 안 주면 주소로 고릅니다.

## Page frames

| 템플릿 | 사용할 때 | 쓰지 않을 때 |
| --- | --- | --- |
| `ListPage` | 같은 종류의 객체 여럿을 찾고 고릅니다(표, 카드 그리드 + 필터 필드). | 한 객체를 볼 때(`DetailPage`), 목록 옆에서 상세를 함께 볼 때(`ListDetailPage`) |
| `DetailPage` | 한 객체를 보고 그 객체에 액션합니다(헤더, 본문 + 사이드 영역, 액션 바). | 값을 입력해 저장할 때(`FormPage`) |
| `FormPage` | 값을 입력해 저장하거나 주문합니다(두 열, 한 열, 가운데). | 읽기 위주인 객체(`DetailPage`), 셸 밖 한 가지 일(`FocusPage`) |
| `OverviewPage` | 패널 여럿을 한 페이지에 놓습니다(대시보드, 설정, 보고서). | 한 종류의 목록(`ListPage`) |
| `ListDetailPage` | 목록에서 고른 항목의 상세를 옆 영역에서 봅니다(부모 800 아래는 한 번에 하나 — 상세를 보이면 헤더는 숨은 글로 남아 h1이 읽힙니다). 머리 액션 · 얼럿은 다른 페이지 템플릿과 같은 `primaryAction` · `secondaryActions` · `notice`(얼럿은 머리 칸 밖이라 상세만 보여도 남습니다) · 상세 칸 안쪽 여백은 `detail.variant`(`inset` 기본 · `flush`). 목록 칸 안 `DataTable`은 `minWidth`를 주지 않으면 최소 너비 0(칸을 따름 — 열 너비는 보이는 열의 내용으로 정해집니다 · 다른 자리 기본 760 · 주면 그 값). 칸이 좁아 덜 중요한 열을 뺄 때는 열의 `hideBelow` 480 단계를 씁니다. | 상세가 길어 페이지를 옮겨야 할 때(`DetailPage`) |
| `DocumentPage` | 문서 한 장을 앞뒤로 넘기며 봅니다(검토, 미리 보기 — 위 행에 뒤로, 제목, 앞뒤 이동). | 액션이 많은 객체(`DetailPage`) |
| `FocusPage` | 셸 밖에서 한 가지 일만 합니다(로그인 — 가운데, 둘로 나눔). | 셸 안의 입력(`FormPage`) |

## Example pages and sample screens

예제 페이지는 템플릿마다 하나씩 둔 정답 예입니다. 패키지 파일을 복사해 시작합니다.

| 템플릿 | 예제 페이지(데모 앱) | 패키지 파일 | 샘플 화면(데모 앱) |
| --- | --- | --- | --- |
| `SiteFrame` | `/examples/list-page` | `kriedombu-ui/dist/examples/site-frame.tsx` | `/screens/products`, `/screens/checkout` |
| `AdminFrame` | `/examples/detail-page` | `kriedombu-ui/dist/examples/admin-frame.tsx` | `/screens/admin`, `/screens/admin/orders` |
| `PlainFrame` | `/examples/focus-page` | `kriedombu-ui/dist/examples/plain-frame.tsx` | `/screens/login`, `/screens/notice?kind=404` |
| `ListPage` | `/examples/list-page` | `kriedombu-ui/dist/examples/list-page.tsx` | `/screens/products`, `/screens/admin/orders` |
| `DetailPage` | `/examples/detail-page` | `kriedombu-ui/dist/examples/detail-page.tsx` | `/screens/products/p0001`, `/screens/admin/orders/OR-3006` |
| `FormPage` | `/examples/form-page` | `kriedombu-ui/dist/examples/form-page.tsx` | `/screens/checkout`, `/screens/admin/products/new` |
| `OverviewPage` | `/examples/overview-page` | `kriedombu-ui/dist/examples/overview-page.tsx` | `/screens/admin`, `/screens/admin/settings`, `/screens/admin/reports` |
| `ListDetailPage` | `/examples/list-detail-page` | `kriedombu-ui/dist/examples/list-detail-page.tsx` | `/screens/admin/applications` |
| `DocumentPage` | `/examples/document-page` | `kriedombu-ui/dist/examples/document-page.tsx` | `/screens/admin/review/1` |
| `FocusPage` | `/examples/focus-page` | `kriedombu-ui/dist/examples/focus-page.tsx` | `/screens/login` |

셸 템플릿은 패키지 파일이 따로 있고, 데모 앱에서는 그 셸을 쓰는 첫 페이지 템플릿의 예제 페이지에서 함께 보입니다(예: `SiteFrame` → `/examples/list-page`).

템플릿 밖의 예제 파일도 있습니다. 앱 루트의 오류 화면 셋(`not-found.tsx`, `error.tsx`, `global-error.tsx`)과, 패널 하나만 실패할 때 쓰는 패널 에러 바운더리(`panel-boundary.tsx` — `overview-page.tsx`와 같은 폴더)입니다. 사용법은 [오류 화면](./getting-started.md#6-error-screens)에 있습니다.

## What frames decide

- 영역 이름은 템플릿이 닫았습니다. 너비와 간격은 열거형만 받습니다.
- 영역 순서가 곧 화면 읽기 순서이고 Tab 순서입니다.

### Action placement

액션은 데이터로만 받고, 버튼은 템플릿이 그립니다. 받는 것은 링크, press, 제출, 인쇄, 이름 붙은 메뉴입니다.

- 넘치는 보조 액션은 「더보기」로 접습니다. 넓으면 보조 둘까지 보이고, 부모 너비 480 아래는 모두 접습니다. 보조가 하나뿐이면 접지 않고 버튼 그대로 둡니다. 나눈 칸에 글이 들어가지 않으면 한 열로 쌓습니다.
- 아이콘은 컴포넌트로 전달합니다(`icon: Plus`). 글 앞에 놓이고, 한 줄에서 아이콘이 있는 액션과 없는 액션을 섞지 않습니다.
- 액션과 헤더 데이터(`header` · `DocumentPage`의 `bar`)는 `id` · `data-*` · `aria-*`를 받아 그 루트에 그대로 붙입니다. 헤더는 `page-head`(숨은 제목이면 그 `h1` · `FocusPage`는 `focus-head` · `DocumentPage`는 `document-bar`)입니다. 테스트 · 분석용 표시는 컴포넌트 안쪽 이름을 찾지 말고 여기에 답니다.

### Bands and hero

| 하고 싶은 것 | 쓰는 것 |
| --- | --- |
| 헤더 행을 화면 너비 밴드에 얹기 | `header.band` |
| 첫 화면 밴드(글 + 화면 끝까지 닿는 그림) | `OverviewPage`의 `hero` |
| 제목 위 짧은 분류 글 | `hero.eyebrow` (글만) |

밴드의 바탕, 여백, 글과 그림의 비율, 쌓는 너비는 템플릿이 정합니다. 앱은 밴드를 직접 만들지 않습니다.
`hero.text`(설명)는 헤더 설명보다 한 단계 큰 보조 텍스트로, 제목 아래 24에 섭니다.

### Sticky columns

| 하고 싶은 것 | 쓰는 것 |
| --- | --- |
| 내릴 때 사이드 영역을 sticky로 | `DetailPage`, `FormPage`(두 열)의 `asideSticky` |
| 상세 본문 영역(사진 영역)을 sticky로 | `DetailPage`의 `mainSticky` |

- 사이드 영역 전체가 sticky로 붙습니다. 두 열일 때만, 헤더 아래에 붙고, 사이드 영역이 화면보다 길면 풀립니다.
- 사이드 영역 안 패널에 `sticky`를 걸지 않습니다.
- `mainSticky`는 `asideSticky`와 같은 위치, 같은 기준이고 열마다 따로 측정합니다. 둘 다 켜면 짧은 열이 sticky가 됩니다.

### Title placement

- **상품 상세처럼 제목이 사진 옆에 설 때:** `DetailPage`의 `headerAt="aside"`. 같은 `header`를 사이드 영역 맨 위에 그립니다. 한 열이면 사진 → 제목 → 구매 영역 순서이고, 헤더 액션은 받지 않습니다.
- **셸 밖 한 가지 일(`FocusPage`):** 패널과 패널 안 맨 위 제목, 설명(`header`)을 템플릿이 그립니다. 로고 행은 `top`, 실패 얼럿은 패널 밖 위 `notice`, 가입 링크 · 도움말처럼 패널 밑에 둘 것은 패널 밖 아래 `bottom`입니다(사이 16 · 패널을 하나 더 두지 않습니다). 패널 안에 직접 `h1`이나 `SectionHead level={1}`을 두지 않습니다.
