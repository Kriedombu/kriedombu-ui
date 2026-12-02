# kriedombu-ui

## 0.1.2

### Patch Changes

- 9eb7c7a: 서버와 브라우저의 ICU 판이 달라도 17 DateField · 26 TimeField · DateRange의 첫 그림이 깨지지 않습니다.

  - 구획 사이 글을 런타임 ICU에 맡기지 않습니다 — 날짜는 점 하나(`2026.11.25`), 시각은 `오전 9:05`. CLDR 49(ICU 79 — Homebrew Node 26 등)가 한국어 숫자 날짜를 `2026/11/25`로 바꿔, 서버 HTML과 브라우저(CLDR 48)의 첫 그림이 갈려 React #418이 나던 결함을 고쳤습니다. 겉모양은 그대로입니다.
  - `timeText`도 ICU 없이 같은 글(`오전 9:05`)을 만듭니다.
  - 테스트한 Node를 26.13.1로 올렸습니다(engines `>=26.13.1 <27`). Node 24는 이 판부터 테스트하지 않습니다 — pnpm은 버전이 다르면 경고만 냅니다.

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
