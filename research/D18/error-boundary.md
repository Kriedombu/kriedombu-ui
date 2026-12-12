# D18 · 오류 경계(error boundary) 조사

- 레포: `../kriedombu-ui` (master 8876923 · 읽기만 함 · 2026-12-12)
- 액션플랜 원문 줄(`docs/액션플랜-디자인시스템.md:43`): 「D18 | 성능 · 복원력 | 패키지 번들 크기 예산 · 데모 측정, 하이드레이션 전 제출 패턴, 오류 경계 확인」
- 보고서 원문 줄(`reports/레퍼런스 원칙 대비 누락-기능.md:72`): 「오류 경계(error boundary) 규칙은 확인하지 못했습니다.」 · 같은 글 152행 「오류 경계 유무 … 재지 않았습니다」

용어
- **오류 경계(error boundary)**: React가 그리는 중(렌더 · 생명주기)에 던져진 오류를 잡아 그 아래 화면 대신 대체 화면(fallback)을 그리는 컴포넌트. Next App Router에서는 `error.tsx`(라우트 세그먼트마다) · `global-error.tsx`(루트 레이아웃까지)가 이것을 만든다
- **비동기 오류**: 클릭 처리 · 저장 요청 · 타이머처럼 그린 뒤에 나는 실패. 오류 경계가 잡지 않는다(아래 2절). 이 글에서 따로 적는다

---

## 1. 지금 상태 (파일:줄 근거)

### 1-1. 패키지(`components/`)에 오류 경계가 있는가 — **없음**

- `components/` 전체에서 `componentDidCatch` · `getDerivedStateFromError` · `react-error-boundary` · `ErrorBoundary` · `catchError` · `onCaughtError` · `onUncaughtError` 검색 결과 0건(grep · 테스트 파일 포함). `package.json`에도 `react-error-boundary` 의존 없음
- 진입점(`package.json:8-33` — `.` · `./next` · `./app` · `./app/next` · `./theme` · `./eslint` · `./testing`) 가운데 경계를 내보내는 곳 없음. `components/next/index.ts`는 `NextNavLocation` · `NextRouter` · `RouteAnnouncer` · `ScrollTop`뿐
- 패키지 안에서 **그리는 중에 던지는** 곳(경계가 없으면 화면이 통째로 내려가는 원인)
  - 개발 때만: `components/input/field-parts.tsx:43-48`(label 없음) · `components/input/QuantityField.tsx:150-151` · `components/chart/chart-math.ts:4-9`(음수 · NaN 값 — 운영에서는 0) · `components/chart/ChartFrame.tsx:33-35`
  - **운영에서도 던짐**: `components/table/DataTable.tsx:63-64`(선택 · 행 메뉴가 있는데 `rowName` 없음) · `components/nav/SideNav.tsx:133-136`(SideNav.Root 밖에서 하위 컴포넌트). 둘 다 속성 잘못 씀이라 개발 때 걸릴 것으로 추정

### 1-2. 페이지 템플릿이 오류 슬롯을 받는가 — **알림 슬롯(`notice`)만 · 경계 슬롯은 없음**

- 공통 속성 `PageHeadSlots`(`components/templates/types.ts:136-145`): `notice?: ReactNode`(141-142 「머리 아래 알림 자리(Alert · ErrorSummary — 전체 너비)」) · `loading`(143-144). `error`나 `fallback` 슬롯은 없음
- 그리기: `NoticeSlot`(`components/templates/page-head.tsx:326-332`)은 받은 것을 그대로 놓을 뿐, 아래 본문을 감싸지 않음. `ListPage.tsx:49` · `DetailPage.tsx:91` · `FormPage.tsx:86,102` · `OverviewPage.tsx:59` · `FocusPage.tsx:88`이 같은 슬롯을 씀
- 셸 템플릿 `SiteFrame` · `AdminFrame` · `PlainFrame`은 `children`을 감싸는 경계 없이 그대로 놓음(`components/templates/PlainFrame.tsx:14-24`). `PlainFrame.tsx:3`은 「안에는 FocusPage(가운데 한 장)나 ErrorState variant="page"(안내 한 장 — 68)를 둔다」 — 오류 화면을 **놓을 템플릿**은 있다
- 문서 `docs/templates.md:13`: 「`PlainFrame` | 메뉴 없이 본문만 놓는 셸입니다(로그인, 알림, 오류 페이지).」

### 1-3. 오류 화면 컴포넌트 — **있음(68 ErrorState)**

- `components/notice/ErrorState.tsx`(100줄 · "use client")
  - 3행: 「메시지 · 스택 · 코드값은 보이지 않는다」 — 오류 객체를 받지 않음(경계와 짝지을 때 앱이 `error`를 전달할 prop이 없음 — 의도로 보임)
  - `variant` page/block(12-13) · `code`(14 — 404 · 403 · 500만 글을 앎 54-55) · `onRetry`(19-20 → 9 RetryButton · 연달아 누르면 쉬는 시간) · `live`(26-27 「나중에 생긴 실패면 role="alert"」 · 기본 false 46) · `inShell`(30-31) · `level`(25 · page면 h1)
- 글 `components/copy/ko.ts:541-558` `errorState`: 404 「페이지를 찾을 수 없습니다」 · 403 · 500 「잠시 문제가 생겼습니다」 / 「다시 시도해도 같으면 관리자에게 알려 주십시오.」 · `unknown: "문제가 생겼습니다"` · `home: "홈으로"` · `previous: "이전 페이지"`. 「죄송」 0건
- 쓰는 규칙 `docs/규칙.md:278`: 「조회 실패 · 없는 화면 · 권한 없음 | `ErrorState`(`page` · `block`) | `/parts/error-state`」. 매니페스트 `components/manifest/components/EmptyState.json:7` 「조회 실패는 ErrorState」 · `ErrorState.json:141-151`(block + onRetry · page 404 · page 403 코드 예)
- 같은 종류: `EmptyState` · `Alert` · `ErrorSummary`(`components/notice/`)

### 1-4. 데모 앱(`app/`)의 Next 오류 파일

| 파일 | 있음? | 근거 |
| --- | --- | --- |
| `app/error.tsx`(또는 세그먼트별 `error.tsx`) | **없음** | `find app -name error.tsx` 0 |
| `app/global-error.tsx` | **없음** | 같은 find 0 |
| `app/not-found.tsx` | 있음 | `app/not-found.tsx:1-16` — 네이티브 `<main id="main">` · `<h1>` · `next/link`로 직접 그림. **패키지 `ErrorState`/`PlainFrame`을 쓰지 않음**(패키지 규칙 `규칙.md:278`과 어긋난 자기 사용) |

- 데모의 오류 화면은 **상태 강제**(`?state=error` 등)로만 나온다: `app/(sample)/screens/(bare)/notice/page.tsx:36-37,129,139` · `app/(sample)/screens/admin/orders/[id]/page.tsx:59` · `app/(sample)/_sample/fills.tsx:52,71`. 실제로 던진 오류를 잡는 길은 없음
- 검사 쪽: `scripts/check-common.mjs:91,312`가 `pageerror`를 세어 잡히지 않은 오류를 실패로 만든다(발견용 · 회복은 아님). `scripts/check-residue.mjs:249` · `scripts/manifest.mjs:539`는 `app/not-found.tsx`를 목록에 둠 — `error.tsx` · `global-error.tsx`는 어느 검사 목록에도 없음

### 1-5. 비동기 오류 — 패키지가 **컴포넌트 안에서 직접** 잡아 보여 줌(오류 경계와 별개)

| 길 | 근거 | 보이는 곳 |
| --- | --- | --- |
| 저장 폼 `useSave` | `components/behavior/use-save.ts:4`(「성공은 토스트 … 거절 · 오류는 폼 위 알림(result), 값은 그대로」) · `76-80`(send가 던지면 `failed` + `isRetryable`) · `96-104`(필드 오류 · 알림) | 폼 위 `Alert` + 토스트 |
| 확인 다이얼로그 · 폼 다이얼로그 | `components/overlay/ConfirmDialog.tsx:202-212`(「열린 채 둔다 — 이유는 error로 보인다」) · `FormDialog.tsx:131-141` | 다이얼로그 안 `error` |
| 명령 결과 영역 | `components/notice/CommandResult.tsx:24-46`(`kind: "error"` · `retry` 또는 `reload` 하나) | 목록 위 같은 위치 |
| 다시 시도 버튼 | `components/button/RetryButton.tsx:39-42`(「실패는 부르는 쪽의 오류 자리가 알린다」 — 개발 때 console.error) · `97-104` | 호출하는 쪽 |
| 행 · 파일 · 사진 | `components/table/LineCard.tsx:93-95,114-116,192`(`error` 슬롯) · `components/table/UndoList.tsx:104-105` · `components/input/FileList.tsx:25-32,145-148` · `components/photo/PhotoManager.tsx:84,283-290` · `components/card/EditableSection.tsx:115` · `components/input/AddressFields.tsx:185-201` | 컴포넌트 안 |
| 토스트 | `components/notice/toast-store.ts` · `Toaster` | 화면 구석 |

- 패키지 `Button`의 `onPress`가 약속(Promise)을 돌려줘도 잡지 않음(Button.tsx에 `isThenable` 없음) — 앱 처리기 안의 실패는 앱이 맡는다. 이를 알리는 문서 줄은 찾지 못함(아래 1-6)
- 패키지가 `startTransition`에 앱 콜백을 넣는 곳: `components/next/back-forward-refresh.tsx:95`(`router.refresh()`) · `components/next/use-list-query.tsx:24,88`. 전이 안에서 던진 오류는 가장 가까운 경계로 간다(2절 React 인용) — 경계가 없으면 루트까지 감

### 1-6. 예제 페이지 · 문서의 안내 — **오류 경계 안내 없음**

- 예제 페이지 레지스트리 `examples/examples.json`: 페이지 템플릿 7(list · form · detail · overview · list-detail · document · focus) + 셸 템플릿 3. **error · global-error · not-found 예제 페이지 없음**. `examples/*.tsx`에서 `error`/`ErrorState` 검색: `examples/plain-frame.tsx:2` 주석 「안에는 FocusPage나 ErrorState variant="page"를 둔다」 한 줄뿐(실패 알림을 `notice`에 두라는 주석 `examples/focus-page.tsx:3` · `examples/admin-frame.tsx:52`)
- `scripts/check-examples-app.mjs:6-9`: 독립 실행 앱은 「데모 앱의 레이아웃 · 경계 · 요청마다 그림은 하나도 없다(앱이 예제 페이지를 옮겨 쓴 첫날 모습)」 — 즉 첫날 앱에는 `error.tsx` · `global-error.tsx`가 없는 채로 빌드 0이 된다
- `README.md` · `docs/getting-started.md` · `docs/templates.md` · `docs/composition.md` · `docs/api.md` · `docs/ai-agents.md` · `docs/support.md` · `docs/intro.md`에서 `error.tsx` · `global-error` · `not-found` · `ErrorState` · 「오류 경계」 검색 0건(`templates.md:13`의 「오류 페이지」 한 낱말뿐)
- `docs/getting-started.md:106-138` 「5. Root layout」은 테마 · 라우터 · 토스트 · 이탈 확인을 한 번씩 두라고 하고, 「One per app」 표(150-161)에 `Toaster` · `LeaveGuard` · `NavProgress`만 있음. `global-error.tsx`가 이 루트 레이아웃을 **바꿔 그린다**는 것, 그래서 CSS · 글꼴 · `ThemeScript` · `ThemeConfigProvider`를 거기 다시 둬야 한다는 줄이 없음
- 앱 쪽 `AGENTS.md`(`components/manifest/AGENTS.md`)에도 오류 파일 언급 없음(grep 0). bin `kriedombu-ui check`도 오류 파일을 보지 않음(`bin/` grep 0)

### 1-7. 이 패키지를 쓰는 앱의 실제 모습(읽기만 · 참고)

- 어드민 `../fullstack-boilerplate-admin-web/app/error.tsx:1-32` — `PlainFrame` + `ErrorState variant="page" code="500" onRetry={retry}` + 「홈으로」 · `useEffect`로 `console.error`. `app/global-error.tsx:1-59` — `globals.css` · 글꼴 · `ThemeScript` · `ThemeConfigProvider`를 다시 두고 `<title>`을 직접 그림(4행 「링크 라우터가 없어 「홈으로」는 쪽을 새로 불러온다」)
- 사용자 웹 `../fullstack-boilerplate-user-web`(HEAD f0dde40): `app/not-found.tsx`만 있고(ErrorState page inShell) **`error.tsx` · `global-error.tsx` 없음**(find 0)
- 즉 두 앱이 서로 다른 모습이고, 어드민의 좋은 패턴이 패키지 문서 · 예제 페이지로 올라오지 않았다(`docs/누락-기능-G-조사.md:1929,1981,2012`이 어드민 패턴을 「선례」로만 적음)

---

## 2. 레퍼런스(1차 문서)

### React 19 (react.dev)

- <https://react.dev/reference/react/Component> 「Catching rendering errors with an Error Boundary」
  - 「By default, if your application throws an error during rendering, React will remove its UI from the screen. To prevent this, you can wrap a part of your UI into an *Error Boundary*.」
  - 「Error boundaries do not catch errors for: Event handlers · Server side rendering · Errors thrown in the error boundary itself (rather than its children) · Asynchronous code (e.g. `setTimeout` or `requestAnimationFrame` callbacks); an exception is the usage of the `startTransition` function returned by the `useTransition` Hook.」
  - 「There is currently no way to write an Error Boundary as a function component. However, you don't have to write the Error Boundary class yourself. For example, you can use `react-error-boundary` instead.」
  - 알갱이(granularity): 「You don't need to wrap every component into a separate Error Boundary. … consider where it makes sense to display an error message. … it wouldn't make sense to place a boundary around every avatar.」
- <https://react.dev/reference/react-dom/client/createRoot> 「Error logging in production」
  - `onCaughtError`: 「Callback called when React catches an error in an Error Boundary.」
  - `onUncaughtError`: 「Callback called when an error is thrown and not caught by an Error Boundary.」
  - `onRecoverableError`: 「Callback called when React automatically recovers from errors.」
  - Next App Router는 루트를 Next가 만든다 — 앱이 `createRoot` 옵션을 줄 위치는 Next 문서에서 찾지 못함(`node_modules/next/dist/docs` 안 `onCaughtError` 검색 0). Next는 대신 `instrumentation-client.ts`(`file-conventions/instrumentation-client.md:6,21-24` — `window.addEventListener('error', …)`)와 서버 `onRequestError`(`instrumentation.md:36-40`)를 안내

### Next 16.5 (`node_modules/next/dist/docs/`)

- `app/api-reference/file-conventions/error.md`
  - 80: 「`error.js` wraps a route segment and its nested children in a React Error Boundary.」
  - 96: 「It does **not** wrap the `layout.js` or `template.js` above it in the same segment. To handle errors in the root layout, use `global-error.js`.」
  - 104: `error`는 `unknown` — 「a value thrown in a Client Component is passed as-is and may not be an `Error`. Narrow it」
  - 111: 서버 오류는 「a generic message with an identifier」 · `error.digest`(113-115)로 서버 기록과 맞춤
  - 117-121 `retry`: 「the function will try to re-fetch and re-render the error boundary's children」 · 157 `reset`: 「In most cases, you should use `retry()` instead.」 · 331: `v16.3.0` `retry` 안정
  - 163: 「Global error UI must define its own `<html>` and `<body>` tags, global styles, fonts, or other dependencies that your error page requires. This file replaces the root layout or template when active.」
  - 165: 「`global-error` and the built-in 500 page render their own document and do **not** include your global styles, so an app-level theme toggle … won't reach them.」
  - 167: 「`metadata` and `generateMetadata` exports are not supported in `global-error.jsx`. As an alternative, you can use the React `<title>` component.」
- `app/api-reference/functions/catchError.md:13-19` — `next/error`의 `catchError`: 세그먼트가 아닌 **컴포넌트 단위** 경계. 「`retry()` re-renders the page inside a Transition」 · 「APIs like `redirect()` and `notFound()` … not accidentally caught」 · 「The error state automatically clears when you do a client navigation」(137: fallback은 클라이언트 컴포넌트)
- `app/getting-started/error-handling.md`
  - 15-19: 오류를 「expected errors」(폼 검사 · 실패한 요청 — 값으로 돌려줌)와 「uncaught exceptions」(경계)로 나눔. 25: 「avoid using `try`/`catch` blocks and throw errors. Instead, model expected errors as return values.」
  - 341-345: 「Error boundaries don't catch errors inside event handlers. … catch the error manually and store it using `useState` or `useReducer`」
  - 376: 「unhandled errors inside `startTransition` from `useTransition`, will bubble up to the nearest error boundary.」
- `app/api-reference/file-conventions/not-found.md:9,49-53` — `global-not-found.js`(실험 · `globalNotFound` 깃발): 맞는 경로가 없을 때 · 레이아웃을 건너뛰므로 CSS · 테마를 그 파일에서 다시

### 디자인 시스템 사례 — 경계를 패키지에 두는가, 앱에 맡기는가

| 시스템 | 찾은 것 | 경계 컴포넌트를 패키지가 주나 |
| --- | --- | --- |
| GOV.UK Design System | 「There is a problem with the service pages」 <https://design-system.service.gov.uk/patterns/problem-with-the-service-pages> — 「Use the same page for all unexpected problems.」 · 「Log all errors and fix them as quickly as possible.」 · 「Only display the page for a short time.」 · 빼라: 「breadcrumbs」 · 「jargon like 500 or bad request」 · 「red text」 · H1 「Sorry, there is a problem with the service」 + 「Try again later.」 | **패턴(화면 내용)만** — 코드 경계는 서비스가 맡음 |
| Primer | Empty states 「Error states」 <https://primer.style/design/ui-patterns/empty-states> — 「concisely summarize the problem」(예: 「Repositories could not be loaded due to a system error」) · 「Vague messages like 'There was a problem' can be frustrating.」 · 「Don't try and push them in a different direction just to get them away from the error.」 | `@primer/react`에 경계 컴포넌트는 찾지 못함(검색 · 확인 못 함 — 컴포넌트 목록 전체를 열지는 않음) |
| Carbon | Empty states pattern <https://carbondesignsystem.com/patterns/empty-states-pattern/> — 오류 종류 셋(권한 · 시스템 · 설정) · 「Problems with a related system are preventing the data from being supplied」 → 「Explain steps the user can take to learn what has happened」 · 여러 위젯이 함께 실패하면 「an empty state that uses just text may be preferable」 | 패턴만 — 경계 컴포넌트 찾지 못함(확인 못 함) |
| Atlassian (Atlaskit) | `@atlaskit/analytics-next` `AnalyticsErrorBoundary` <https://cdn.jsdelivr.net/npm/@atlaskit/analytics-next@11.1.4/docs/50-error-boundary.tsx> — 「Wrap part of your tree in `AnalyticsErrorBoundary` to provide error boundary track to any events created beneath it.」 · 「any error will be catched and tracked automatically.」 | **추적용 경계**는 있음(분석 패키지) · 대체 화면 컴포넌트로서의 디자인 시스템 경계는 찾지 못함. `@atlaskit/report-error`는 npm 403으로 못 읽음 |
| Polaris | 확인 못 함(조사하지 않음 — 옛 사이트 닫힘은 보고서 152행) | — |

정리(추정): 큰 디자인 시스템은 **오류 화면의 내용 · 형태(패턴 · 컴포넌트)**을 주고, React 경계 자체는 앱 · 프레임워크(Next `error.js` · `catchError`, `react-error-boundary`)에 맡기는 쪽이 흔하다. 이 레포의 지금 모습(ErrorState는 있고 경계는 없음)은 그 흐름과 같다. 빠진 것은 **「경계를 어디에 두고 그 안에 무엇을 그리나」를 앱에 알려 주는 문서 · 예제 페이지 · 검사**다.

---

## 3. 누락 기능 목록

| # | 무엇이 없나 | 구체 상황 → 결과 | 고칠 길 | 크기 |
| --- | --- | --- | --- | --- |
| E1 | 앱 문서(README · getting-started · templates · composition · ai-agents)에 `error.tsx` · `global-error.tsx` · `not-found.tsx` 안내 0 | 사용자 웹(f0dde40)처럼 `error.tsx`를 두지 않은 앱에서 상세 페이지 서버 컴포넌트가 던짐 → Next 기본 오류 화면(테마 · 한국어 글 없음 — 글 언어는 추정) · 셸까지 사라짐 · 「다시 시도」 없음 | getting-started 5절 뒤에 「6. 오류 화면」: ① `app/error.tsx` = `PlainFrame`(또는 셸 안이면 `inShell`) + `ErrorState page code=500 onRetry={retry}` + 「홈으로」 ② `global-error.tsx`는 루트 레이아웃을 바꿔 그리므로 CSS · 글꼴 · `ThemeScript` · `ThemeConfigProvider` · `<html>` 속성 · `<title>`을 다시 ③ `not-found.tsx` = `ErrorState code=404` ④ `error`는 `unknown`이고 글로 보이지 않음(ErrorState 3행 원칙 · Next 111) ⑤ 이벤트 · 비동기는 경계가 잡지 않음 → `useSave` · 다이얼로그 `error` · `CommandResult` 표 | 작음 |
| E2 | 예제 페이지에 오류 셋(error · global-error · not-found) 없음 · `check:examples-app`이 오류 파일 없이 빌드 0 | AI · 사람이 예제 페이지만 옮겨 첫날 앱을 만들면 오류 파일이 빠진 채 게이트 0(`check-examples-app.mjs:6-9` 「첫날 모습」) | `examples/error.tsx` · `global-error.tsx` · `not-found.tsx`를 레지스트리(`examples.json`)에 더하고 패키지 파일 `dist/examples`에 포함하고, `check:examples-app`이 독립 실행 앱에 넣어 빌드 + 던지는 테스트 경로 하나로 render(ErrorState · h1 · 테마 · 「다시 시도」) 확인. `check:manifest` 레지스트리 대조도 같이 | 중간 |
| E3 | 데모 앱에 `error.tsx` · `global-error.tsx` 없음 · `app/not-found.tsx:1-16`은 ErrorState를 쓰지 않고 직접 그림 | 샘플 화면 테스트 중 실제로 던지면 `pageerror`로 실패는 나지만(`check-common.mjs:312`) 오류 화면이 패키지 형태로 그려지는지 · 포커스 · 낭독은 한 번도 검사하지 않음. 데모가 제 규칙(`규칙.md:278`)을 어김 | 데모에 세 파일을 패키지 컴포넌트로 두고, 개발 · 검토 빌드에서만 던지는 상태(`?state=throw` — 상태 강제 길 재사용)를 더해 브라우저 테스트(배치 · 접근성 · 다크 · 강제 색상)를 붙임. `check:residue`/`manifest` 목록(`check-residue.mjs:249` · `manifest.mjs:539`)에 새 파일 | 중간 |
| E4 | 경계 대체 화면이 뜰 때 포커스 · 낭독 규칙 없음 | 누른 버튼이 있던 라우트 세그먼트가 `error.tsx`로 바뀜 → 포커스 요소가 사라져 `body`로 떨어짐 · 스크린 리더는 아무 말도 안 할 수 있음(추정 — 측정하지 않음). `ErrorState` `live` 기본 false(46) · 페이지 이동이 아니라 `RouteAnnouncer`가 말할지 확인 못 함 | E3의 던지는 상태로 NVDA · VoiceOver · 포커스 위치를 검사하고, 필요하면 ErrorState page에 「제목으로 포커스」(tabIndex -1) 또는 경계 안내에 `live`를 권함. 근거: WCAG 2.4.3 · 4.1.3(조사 필요) | 중간 |
| E5 | 컴포넌트 단위 경계(패널 하나만 실패) 안내 없음 | OverviewPage 대시보드에서 차트 패널 하나가 그리다 던짐 → 경계가 세그먼트 `error.tsx`뿐이면 **대시보드 전체**가 500 전체 페이지로 바뀜. React 「place a boundary … where it makes sense」 · Carbon 「여러 위젯 실패는 글만」과 어긋남 | 두 길 — 사용자 판정: ㉠ 패키지는 경계를 두지 않고 문서에 Next `catchError`(next/error) + `ErrorState variant="block"` 코드 예를 둠(Next 의존을 `kriedombu-ui/next` 밖으로 끌지 않음) ㉡ `kriedombu-ui/next`에 `catchError`로 만든 얇은 `PanelBoundary`(ErrorState block + retry)를 냄 — 계약 · 매니페스트 · 사용법 · 테스트 · 판정까지 컴포넌트 한 세트. 사례는 대체로 ㉠ 쪽(2절 표 · 추정) | ㉠ 작음 · ㉡ 큼 |
| E6 | 오류 보고(로그) 위치 안내 없음 | 운영에서 `error.tsx`가 뜨지만 아무 데도 남지 않음 — GOV.UK 「Log all errors」와 어긋남. 어드민도 `console.error`만(error.tsx:15-17) | 문서 E1에 「보고는 앱이 맡음 — `error.tsx`의 `useEffect` · `instrumentation-client.ts` · `onRequestError`(Next 문서 줄)」 한 섹션. 패키지는 보고 도구를 고르지 않음 | 작음 |
| E7 | 앱 처리기(`Button onPress` 등) 안 실패 안내 없음 | 앱이 `onPress={async () => await del()}`에서 실패 → 경계도 패키지도 잡지 않아 아무 표시 없이 콘솔에만(React · Next 341-345). 패키지 컴포넌트(`useSave` · 다이얼로그 · `CommandResult` · `RetryButton`)는 잘 잡지만 「그 밖의 처리기는 이것을 써라」는 줄이 없음 | `docs/composition.md`(또는 E1 섹션)에 「실패를 보이는 위치 표」 — 폼 저장 `useSave` · 다이얼로그 `error` · 목록 명령 `CommandResult` · 조회 실패 `ErrorState block` · 잠깐 결과 `notify` · 그리기 오류 `error.tsx`. 린트로 잡을지는 근거 찾은 뒤(확인 못 함) | 작음 |
| E8 | 운영에서도 그리는 중에 던지는 컴포넌트 둘(`DataTable.tsx:63-64` · `SideNav.tsx:133-136`) | 속성 잘못 씀이 개발에서 안 걸리고 운영으로 가면(조건부로 `rowMenu`만 켜지는 경우 등) 화면 전체가 경계로 감. 다른 컴포넌트는 운영에서 조용히 넘김(`chart-math.ts:4-9` · `ChartFrame.tsx:33-35` · `field-parts.tsx:44`) — 패키지 안 규칙이 둘로 갈림 | 같은 패턴 훑기(`throw new` in components — 1-1 목록) 뒤 「개발 때만 던짐」 하나로 맞출지, 운영 던짐을 남길지 사용자 판정. 맞춘다면 정적 검사(그리는 함수 안 `throw`는 `NODE_ENV` 가드 안에서만) + 위반 주입 | 작음–중간 |
| E9 | `global-error`의 「홈으로」 · 테마 | `global-error`는 `NextRouter` 밖이라 `ButtonLink`가 네이티브 `<a>`(`components/behavior/aria-router.tsx:65-71` — `!Link`면 `<a>`)로 페이지를 새로 불러옴(어드민 4행이 이미 앎). 앱 테마 클래스가 닿지 않음(Next 165) | 문서 E1 ②에 그대로 적고, E2 예제 `global-error.tsx`에서 render로 테마 · 링크를 확인. 패키지 고침은 필요 없어 보임(추정) | 작음 |

### 확인 못 한 것

- 경계 대체 화면의 포커스 · 낭독(E4) — 브라우저 · 스크린 리더로 측정하지 않음
- Next 기본 오류 화면의 글 언어 · 형태 — 띄워 보지 않음(사용자 웹 not-found 주석 「Next 기본 404는 영어 문구다」만 근거)
- Primer · Carbon · Polaris에 경계 컴포넌트가 정말 없는지 — 검색 요약 · 패턴 문서만 봄(컴포넌트 목록 전체를 열지 않음). Atlassian `@atlaskit/report-error`는 npm 403
- `global-not-found.js`(실험)를 권할지 — 문서만 읽음
- 사용자 웹 작업 트리 `package.json:50`은 `kriedombu-ui#v0.3.0`을 가리킴(CLAUDE.md의 「v0.11이 v0.6.0을 씀」과 다름) — 어느 브랜치가 지금 것인지 확인 못 함. 오류 파일 유무 판정에는 영향 없음

### D18에서 사람이 고를 것(제안 — 결정 아님)

1. 경계를 패키지가 줄지(E5 ㉡) · 앱에 맡기고 문서 · 예제 페이지만 줄지(E5 ㉠)
2. 운영에서 던지는 컴포넌트를 「개발 때만」으로 맞출지(E8)
3. 오류 화면이 뜰 때 포커스를 제목으로 옮길지 · `live`로 말할지(E4 — 측정한 뒤)
