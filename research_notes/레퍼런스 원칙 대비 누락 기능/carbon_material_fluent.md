# Carbon(+IBM Design Language) · Material Design 3 · Fluent 2의 원칙과 기초 — kriedombu-ui 대조

조사일 2026-12-03. 레퍼런스 주장에는 URL을, 레포 주장에는 파일 경로를 붙였다. m3.material.io는 자바스크립트로 그려져 WebFetch로 본문을 읽지 못했다. Material 3 쪽 근거는 Google 공식 블로그 · Android 개발자 문서 · Flutter 토큰 파일 · 검색 요약이고, 각 줄에 그렇다고 적었다. ibm.com/design/language/philosophy/principles 본문도 열리지 않아(잘림) 검색 요약만 썼다.

## 질문 1. 세 시스템의 최상위 원칙은 무엇이고, 어떻게 규칙 · 토큰으로 바뀌는가

### Takeaway
Carbon은 원칙을 「열림 · 포용 · 모듈과 유연 · 사용자 먼저 · 일관」으로 적고, 이를 **역할 기반 토큰(테마가 바뀌어도 역할은 그대로)**과 레이어(layer) 모델로 운영한다. IBM Design Language 철학은 그 위에 있다. Material은 「personal · adaptive · expressive」를 동적 색(시드 → 역할) · 창 크기 등급 · 스프링 모션 토큰으로 운영한다. Fluent 2의 원칙 넷은 「Natural on every platform · Built for focus · One for all, all for one · Unmistakably Microsoft」이고 global/alias 두 층 토큰과 고대비 테마로 운영한다. 세 곳 모두 원칙 하나하나를 사용자 경험의 이유(rationale)로 적는다. kriedombu-ui의 원칙 셋은 만드는 절차의 원칙이라는 점이 다르다.

### Cited Findings
**Carbon / IBM Design Language**
- Carbon의 원칙은 다섯이다. Open(오픈소스처럼 나눠 만듦, 쓰는 이가 만드는 이) · Inclusive(「designed and built to be accessible to all」) · Modular and flexible(팀이 필요한 대로 조합) · User first(사람이 필요로 하는 것에 대한 조사 기반) · Consistent(함께 맞물리도록 처음부터 설계) — [What is Carbon?](https://carbondesignsystem.com/all-about-carbon/what-is-carbon/)
- Carbon은 「Built on the IBM Design Language」이고, IBM Design Language가 토대를 정하면 Carbon이 그것을 코드 · 컴포넌트 · 지침으로 옮긴다 — [What is Carbon?](https://carbondesignsystem.com/all-about-carbon/what-is-carbon/)
- Carbon 기초(elements)는 Color · Typography · Spacing · Motion · Icons · Pictograms · Themes · 2x Grid, 지침(guidelines)은 Accessibility · Content · Carbon for AI이고, Data visualization은 따로 한 갈래(차트 종류 · 디자인 · 색 팔레트 · 대시보드)다 — [What is Carbon?](https://carbondesignsystem.com/all-about-carbon/what-is-carbon/)
- IBM Design Language의 기풍은 「Think → Guide」 · 「Build Bonds」다. 원칙 묶음에는 「Uniquely Unified」(연속성과 창의성)와 「Expertly Executed」가 있고, 「로고를 가려도 IBM 것으로 알아보겠는가」 같은 자기 점검 물음이 붙는다. 철학의 표현은 바뀔 수 있어도 원칙은 오래 가도록 설계했다고 적는다(검색 요약 — 원문 페이지는 잘려서 열지 못함) — [IBM Design Language principles](https://www.ibm.com/design/language/philosophy/principles); [Point of view](https://ibm.com/design/language/philosophy/pov)
- 운영 방식은 이렇다. 「Tokens are universal and never change across themes」 · 「Roles cannot be changed between themes」 · 「Each theme shares the same variables and roles, with only the value changing」. 테마는 White · Gray 10 · Gray 90 · Gray 100 넷이고, Sass `with`로 기본 토큰 값을 바꾸거나 토큰을 더할 수 있다 — [Carbon Themes](https://carbondesignsystem.com/elements/themes/overview/)

**Material Design 3**
- Material You(2021)는 personal(배경화면 같은 개인 신호에서 팔레트를 뽑아 경험 전체에 적용) · adaptive(화면 크기에 맞춰 늘어나는 컴포넌트, 폴더블 같은 새 기기로 넓힘) · expressive를 축으로 삼았다(검색 요약) — [Announcing Material You](https://material.io/blog/announcing-material-you)
- Material 3 Expressive(2025년 5월 발표)는 「더 자연스럽고 탄력 있는(springy) 모션」, 굵기 · 너비 축을 가진 가변 글꼴, tertiary 같은 색 역할 추가를 담았다(검색 요약) — [Google blog: Material 3 Expressive](https://blog.google/products/android/material-3-expressive-android-wearos-launch)
- M3 Expressive는 토큰으로 움직이는, 구현하기 쉬운 모션 체계를 더했다(검색 요약) — [M3 Expressive codelab](https://codelabs.developers.google.com/codelabs/mdc-102-objc)

**Fluent 2**
- 원칙 넷과 이유: ① Natural on every platform — 기기에 맞추고 사람이 이미 아는 것 위에 짓는다. 플랫폼 기본 컴포넌트를 약 80% 재사용하고 대표 경험에 집중한다 ② Built for focus — 흐름을 끊지 않는다. 시각적 어수선함을 줄여 차분함과 자신감을 준다 ③ One for all, all for one — 다양한 관점과 능력을 반영하고 다양한 사람을 일찍 참여시킨다 ④ Unmistakably Microsoft — 색 · 소리 · 일러스트 · 아이콘 같은 대표 요소를 나눠 써서 「하나의 Microsoft」로 느끼게 한다 — [Fluent 2 Design principles](https://fluent2.microsoft.design/design-principles)
- 운영 방식: Global 토큰(맥락 없는 원값 — 색 hex · 글 · radius · 선 두께 · 모션 값)과 Alias 토큰(뜻을 붙인 이름 — 쓰는 곳으로 이름을 지음)의 두 층이다. 토큰이 OS의 라이트 · 다크 · **고대비** 테마와 브랜드 요소를 받치고, 시스템 전체에서 색 대비가 충분하도록 설계했다 — [Fluent 2 Design tokens](https://fluent2.microsoft.design/design-tokens)

### Inferences
- 세 시스템의 원칙은 **사용자 경험 원칙**(포용 · 집중 · 적응 · 개인화)이다. kriedombu-ui의 원칙 셋은 「시스템이 정하고 화면이 따른다 · 레퍼런스에서 고른다 · 컴포넌트 모양은 사용자가 하나씩 판정」(`/Users/clarko/Documents/외주/kriedombu-ui/CLAUDE.md` 「원칙」)으로, **거버넌스 · 절차 원칙**이다. 그래서 「이 컴포넌트가 왜 이렇게 생겼는가」를 사용자 경험의 이유로 따져 볼 상위 원칙이 레포에 없다. 판정 · 레퍼런스 출처가 그 자리를 대신한다 — 부분
- Carbon의 「Modular and flexible」(Sass `with`로 값 바꾸기 · 토큰 더하기)과 Fluent의 alias 오버라이드는 테마 층에서 값을 바꾸도록 열어 둔다. kriedombu-ui도 같은 자리(테마 값)만 연다 — 역할별 `overrides`와 이유(`/Users/clarko/Documents/외주/kriedombu-ui/docs/명세/01-테마.md` 4절). 컴포넌트 모양을 오버라이드하는 길은 닫았다(`/Users/clarko/Documents/외주/kriedombu-ui/docs/규칙.md` 2절). 방향은 같고 더 엄격하다 — 어긋남 아님
- Fluent ④와 IBM 「Uniquely Unified」(로고를 가려도 알아보는가)는 브랜드 서명 요소를 기초로 삼는다. kriedombu-ui는 화이트라벨(시드 색 · 글꼴만 바꿈)이라 브랜드 서명 층(일러스트 · 소리 · 고유 모양)이 없다. 여러 고객 잎에 나눠 주는 패키지의 성격상 의도된 빈칸으로 보인다(추정)

### Gaps
- IBM Design Language 원칙의 셋째 묶음 이름과 본문은 확인 못 함(원문 페이지가 잘림)
- m3.material.io의 정식 원칙 페이지 본문은 확인 못 함(JS 렌더). 「personal · adaptive · expressive」는 블로그 · 검색 요약에 기댄 것

## 질문 2. 각 시스템이 전용 규칙을 두고 1급으로 다루는 기초는 무엇인가(값 · 토큰 포함)

### Takeaway
세 곳 모두 색/테마 · 글 · 간격 · 모션 · 아이콘 · 접근성 · 내용(글쓰기)을 1급 기초로 둔다. 레이어 · 높이(Carbon layer · M3 surface container · Fluent shadow ramp), 상태 표현(Carbon 단계 이동 · M3 상태 레이어 불투명도), 모션 토큰(Carbon productive/expressive · M3 spring), 데이터 시각화 팔레트(Carbon 14색 범주형 등), 적응형 배치(M3 창 크기 등급 · Fluent 크기 등급 + 반응 기법 다섯)는 숫자 토큰까지 갖춘 규칙이다.

### Cited Findings
**색 · 레이어 · 상태(Carbon)**
- 바탕 `$background`는 White #ffffff · Gray 10 #f4f4f4 · Gray 90 #262626 · Gray 100 #161616. 「In the light themes, layers alternate between White and Gray 10 with each added layer」, 다크 테마는 레이어마다 한 단계 밝아짐(Gray 100 → 90 → 80 → 70). 입력 바탕은 `Field` 토큰 그룹 — [Carbon Color overview](https://carbondesignsystem.com/elements/color/overview/)
- 상태 토큰 규칙: hover = 팔레트 단계 사이 반 단계(Black-Gray 70은 반 단계 밝게, Gray 60-White는 어둡게) · active = 두 단계 · selected = 한 단계 · focus는 라이트 Blue 60 · 다크 White, 3:1, `$focus-inset` · `$focus-inverse`. disabled는 늘 회색이고 WCAG 대비 요구에서 빠진다 — [Carbon Color overview](https://carbondesignsystem.com/elements/color/overview/)
- 대비: 작은 글(24px 아래) 4.5:1 · 큰 글 3:1 · **데이터 시각화를 포함한 그래픽 요소 3:1** — [Carbon Color overview](https://carbondesignsystem.com/elements/color/overview/)

**모션(Carbon)**
- productive(과업 중 미세 상호작용 — 버튼 상태 · 펼침 목록 · 표)와 expressive(새 페이지 · 주요 액션 · 시스템 알림 같은 중요한 순간, 아껴 씀) 둘로 나눈다 — [Carbon Motion](https://carbondesignsystem.com/elements/motion/overview/)
- 곡선: productive standard `cubic-bezier(0.2, 0, 0.38, 0.9)` · entrance `(0, 0, 0.38, 0.9)` · exit `(0.2, 0, 1, 0.9)`; expressive standard `(0.4, 0.14, 0.3, 1)` · entrance `(0, 0, 0.3, 1)` · exit `(0.4, 0.14, 1, 1)`. standard = 움직이는 내내 보이는 요소, exit = 화면에서 빠지는 요소(모달 · 토스트). 다시 불릴 옆 패널은 standard — [Carbon Motion](https://carbondesignsystem.com/elements/motion/overview/)
- 시간 토큰: `duration-fast-01` 70ms(버튼 · 토글) · `fast-02` 110ms(페이드) · `moderate-01` 150ms(작은 펼침) · `moderate-02` 240ms(펼침 · 시스템 알림 · 토스트) · `slow-01` 400ms(큰 펼침 · 중요 알림) · `slow-02` 700ms(배경 어둡게). 미세 상호작용은 ease-out으로 90-120ms. 상태 전환은 모션 없이도 전해져야 한다 — [Carbon Motion](https://carbondesignsystem.com/elements/motion/overview/)

**데이터 시각화(Carbon)**
- 범주형 팔레트 14색, 「applied in sequence strictly」. 순서는 이웃한 색의 대비가 가장 크도록 짰다. 범주 수를 미리 알면 단색 그룹(Purple · Blue · Cyan · Teal)을 쓸 수 있다 — [Carbon Data viz color palettes](https://carbondesignsystem.com/data-visualization/color-palettes/)
- 순차형은 단색 10단계(Blue · Purple · Cyan · Teal) — 라이트는 가장 어두운 단계가 가장 큰 값, 다크는 가장 밝은 단계가 가장 큰 값. 발산형은 둘(빨강-시안 = 온도, 보라-청록 = 온도 아닌 값). 경고 팔레트는 빨강(위험) · 주황(심각한 경고) · 노랑(경고) · 초록(정상). 그라데이션으로 순차형을 대신하지 않는다 — [Carbon Data viz color palettes](https://carbondesignsystem.com/data-visualization/color-palettes/)

**상태 · 높이 · 배치(Material 3)**
- 상태 레이어 불투명도(Flutter의 M3 토큰 생성 데이터): hover 0.08 · dragged 0.16 · focus · pressed는 버전에 따라 0.12 → 0.10으로 바뀌었다 — [Flutter gen_defaults state.json (이전)](https://flutter.googlesource.com/mirrors/flutter/+/a5d5cd7a7bc6b77f438e3bf427b415e8dd915cfb/dev/tools/gen_defaults/data/state.json); [Flutter gen_defaults state.json (다른 버전)](https://flutter.googlesource.com/mirrors/flutter/+/c83f80b2367baf0560fd9c73553a10b2fc51df5b/dev/tools/gen_defaults/data/state.json) — m3.material.io 원문과 직접 대조하지 못함
- M3는 색조(tint)로 높이를 나타내던 방식을 떠나 **높이와 묶이지 않은 surface 역할**(Surface Container Lowest · Low · (기본) · High · Highest)로 바꿨다. +1 → Container Low, +2 → Container, +3 → Container High, +4 · +5는 폐기 → Container Highest(검색 요약) — [Material blog: Tone-based surface color](https://material.io/blog/tone-based-surface-color-m3)
- 창 너비 등급: compact < 600dp · medium ≥ 600dp · expanded ≥ 840dp. large · extra-large는 데스크톱 · 외부 화면용으로 더해졌다. 너비와 높이 등급을 따로 가진다 — [Android: Use window size classes](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes)
- 표준 배치(canonical layouts)는 list-detail · supporting pane · feed — [Android: Canonical layouts](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts)
- M3 Expressive 모션은 spatial(위치 · 배치)과 effects(투명도 · 색)로 나뉘고 빠름 · 기본 · 느림 변형이 있다(제3자 구현 · 검색 요약 — 공식 값 확인 못 함) — [M3 Expressive codelab](https://codelabs.developers.google.com/codelabs/mdc-102-objc)

**양방향 · RTL(Material — 이전 버전)**
- 앞 · 뒤 버튼이 가장 중요한 뒤집기 대상이다. 시간 · 순서는 RTL에서 오른쪽 → 왼쪽으로 흐른다. 실물 · 미디어 조작(재생 · 빨리 감기)은 뒤집지 않는다. 체크 표시를 뒤집을지는 시스템마다 다르다(Codex는 뒤집음 · Spectrum은 뒤집지 않음) — [Material (M2) Bidirectionality](https://m2.material.io/go/design-bidirectionality); [Wikimedia Codex](https://doc.wikimedia.org/codex/latest/style-guide/bidirectionality.html); [Adobe Spectrum](https://spectrum.adobe.com/page/bi-directionality)

**높이 · 모션 · 배치 · 아이콘 · 글 · 접근성(Fluent 2)**
- 높이: key 그림자(날카로움 · 방향 · 가장자리)와 ambient 그림자(부드러움 · 거리) 둘. 「Consistent shadow direction conveys a perceived light source」. 낮은 단계 `$shadow2` · `4` · `8` · `16`, 높은 단계 `$shadow28`(bottom sheet · 사이드 내비게이션) · `$shadow64`(다이얼로그). 라이트 · 다크가 같은 토큰을 다른 컴포넌트에 쓴다. 색 바탕 위에는 밝기에서 계산한 브랜드 그림자를 쓰고 기본 그림자 단계를 쓰지 않는다. Windows는 key 그림자 대신 선(stroke)을 쓴다 — [Fluent 2 Elevation](https://fluent2.microsoft.design/elevation)
- 모션 원칙: Functional · Natural(관성 · 무게) · Consistent · Appealing. 큰 요소 · 먼 거리일수록 길게, 전환 종류(나타남/사라짐 · 높이 · 최상위 페이드 · 컨테이너 변형), 차례(stagger) · 위계. 동작 줄이기: 「no motion」 설정, 번쩍임 금지, 포커스 요소에만 모션, ARIA live로도 전달. 시간 · 곡선 토큰의 수치는 이 페이지에 없음 — [Fluent 2 Motion](https://fluent2.microsoft.design/motion)
- 배치: 기본 단위 4px(아이콘 패딩 정렬용 2 · 6 · 10 포함) · 터치 영역 최소 iOS · 웹 44×44, Android 48×48. 크기 등급 small 320-479 · medium 480-639 · large 640-1023 · x-large 1024-1365 · xx-large 1366-1919 · xxx-large 1920+. 반응 기법 다섯 — reposition · resize · reflow · show/hide · re-architect(큰 창에서 목록 옆 상세). 12열 그리드 · manuscript 그리드. 이 페이지에는 RTL 지침이 없다 — [Fluent 2 Layout](https://fluent2.microsoft.design/layout)
- 아이콘: Regular = 길 찾기(고를 수 있는 동작), Filled = 선택 상태 · 무게가 필요한 작은 순간. 12px은 정보 전달 전용(누르지 않음). 크기별 그림을 쓰고 키우지 않는다. 시스템 아이콘은 단색. 이름은 기능이 아니라 모양(「Shield, not security」). 문화권마다 상징이 다른지 점검 — [Fluent 2 Iconography](https://fluent2.microsoft.design/iconography)
- 글쓰기: 쉽게 · 빨리 요점 · 사람처럼 · 맥락에 따라 어조. 현재 시제 · 능동태 · 2인칭. 마침표는 완전한 문장 뒤에만 — 헤더 · 버튼 · 라벨 · 점 목록에는 마침표 없음. 느낌표는 아낌. 링크 글은 구체적으로(「여기를 누르세요」 금지). 「위 · 아래 · 왼쪽 · 오른쪽」 같은 방향 말은 접근성 · 현지화에 나쁘므로 피함 — [Fluent 2 Content design](https://fluent2.microsoft.design/content-design)
- 접근성(WCAG 너머): 400% 확대에서 가로 스크롤 없음 = 320px까지 설계 · 글 200%에서 잘림 없음 · 다이얼로그가 닫힌 뒤 포커스를 잃지 않음 · 설계 명세에 화면 읽기 주석 · 포커스 순서 · 의미 구조를 적음 · WAI-ARIA APG를 따름 · 인지 접근성(짧고 일관되고 새 정보만). 큰 글 = 18.5px 굵게 또는 24px 보통 — [Fluent 2 Accessibility](https://fluent2.microsoft.design/accessibility)

### Inferences
- 「레이어 · 높이」는 세 곳 모두 1급이지만 방식이 갈린다. Carbon은 색 단계(그림자 없이 레이어마다 번갈아 · 다크는 밝게), M3는 높이와 떼어 낸 surface 역할, Fluent는 그림자 단계 + 선. 「그림자 없이 색으로 레이어를 가른다」는 Carbon과 M3 최신 방향이 겹친다
- 「상태」는 Carbon이 단계 이동(hover 반 단계 · active 두 단계 · selected 한 단계), M3가 내용 색 위에 덧씌우는 불투명도 레이어다. 어느 쪽이든 **모든 컴포넌트에 같은 계산식**이 걸린다는 점이 공통이다

### Gaps
- Fluent 2 모션 시간 · 곡선 토큰 수치(ultraFast-ultraSlow · curve 이름)는 공식 페이지에서 확인 못 함
- M3 Expressive spring 토큰 수치 · M3 large(1200?) · extra-large(1600?) 경계 수치는 1차 출처에서 확인 못 함 — 적지 않음
- M3의 타이포그래피 스케일(display · headline · title · body · label)과 Carbon productive/expressive 글 세트는 이번에 원문을 열지 못해 근거로 쓰지 않음
- Carbon 자체의 RTL · 세계화 지침 페이지는 검색에서 찾지 못함 — 있는지 확인 못 함
- Fluent 2 고대비 · forced colors 지침은 접근성 · 높이 페이지 어디에도 없었다(토큰 페이지가 고대비 테마를 받친다고만 적음)

## 질문 3. 기초마다 레포는 무엇을 가졌는가(있음 · 부분 · 없음 · 어긋남)

### Takeaway
색 역할 · 시드 생성 · 밀도 · 간격 · 접근성(강제 색상 · 동작 줄이기 · 320 너비) · 글쓰기 규칙은 「있음」이다. 모션(이름만 Carbon이고 값 · 종류가 다름), 높이(그림자 역할 하나), 아이콘(크기만 정함 · 토큰 없음), 국제화(논리 속성은 있으나 `ko-KR` 고정)는 「부분」이다. 데이터 시각화 범주형 팔레트 · 고대비 테마(`prefers-contrast`) · 아이콘 RTL 뒤집기 규칙은 「없음」이다. 도넛 조각 색 · 휴대폰 터치 영역 크기는 레퍼런스와 「어긋남」이다(터치 영역은 사용자 판정으로 정한 것).

### Cited Findings
아래 표에서 레퍼런스 근거는 질문 2의 URL이고, 레포 근거는 경로다.

| 기초 | 레퍼런스가 1급으로 두는 것 | 레포 | 판정 |
| --- | --- | --- | --- |
| 원칙 | 사용자 경험 원칙 + 이유(Carbon 5 · Fluent 4 · M3 3) | 절차 원칙 셋(`/Users/clarko/Documents/외주/kriedombu-ui/CLAUDE.md` 원칙 1-3). 사용자 경험 원칙 문서는 찾지 못함 | 부분 |
| 색 · 테마 역할 | 역할 고정 · 값만 테마별(Carbon) · global/alias(Fluent) · 시드 → 역할(M3) | 역할 이름 64개(`docs/명세/01-테마.md` 2절 · `docs/명세/테마-값.json`) · 시드 하나에서 라이트 · 다크를 만드는 `createTheme`(`components/theme/generate.ts` · `create-theme.ts`) · 의존성 `@material/material-color-utilities` 0.3.0(`package.json:108`) · HCT 채도 · 톤 기준(`docs/명세/01-테마.md` 3절) · 원값 스케일 `components/theme/radix-scales.json`(global에 해당) | 있음 |
| 고대비 테마 | Fluent 토큰이 고대비 테마를 받침 · Carbon `$focus-inverse` | 강제 색상(`forced-colors`) 규칙 32곳(`components/styles/*.css`) · 05 강제 색상 줄(`docs/명세/05-정한-것.md:197`). `prefers-contrast` 0곳(`components/` grep). 고대비 테마 파일 없음(`components/themes/`에 darren-web · darren-admin뿐) | 부분(강제 색상만) · 고대비 테마는 없음 |
| 레이어 · 높이 | Carbon layer 번갈아 · M3 surface container 5단 · Fluent shadow 2-64 | 바탕 역할 `background` · `surface` · `surface-secondary` · `surface-tertiary` · `overlay` · `segment`(`01-테마.md` 2절). 그림자는 역할 `overlay-shadow` 하나(`components/themes/darren-web.css:73` 라이트 3겹 · `:155` 다크는 안쪽 흰 선 0.3). 카드 · 패널에는 그림자 없음(`docs/기초-나머지.md` 1 · `docs/명세/40-카드-사진-배치-차트.md:21`). 패널 안에 패널을 넣지 않음 [만든 쪽](`40-…md:22`). 하단 고정 바 그림자 `0 -4px 12px 6%`는 근거 없음으로 적힘(`docs/명세/50-창-알림-상태.md:240`) | 부분 |
| 상태 | Carbon 단계 이동 · M3 불투명도 레이어 · 모든 컴포넌트 같은 식 | 상태 목록(누름 7 · 입력 8 — `docs/명세/00-공통.md` 5절) · 역할 `hover` · `row-hover` · `sel` · `press`를 대비 임계값으로 한 단계씩 고름(R3 — `01-테마.md` 3절) · 비활성 0.5(HeroUI — `기초-나머지.md` 12) · 처리 중은 흐리지 않음. dragged 상태는 목록에 없음(PhotoManager · SplitPane은 끌기가 있음 — 끌기 중 모양 규칙은 확인 못 함) | 있음(끌기 상태만 확인 못 함) |
| 모션 | Carbon productive/expressive × standard/entrance/exit · 시간 6 · Fluent 원칙 4 + 줄이기 | 시간 토큰 6 · 곡선 4(`components/styles/tokens.css:23-32` · 원본 `components/tokens/source.mjs:73-89`) · 동작 줄이기에서 모두 뺌(`00-공통.md` 5절 · `0.01ms !important` 4곳) · JS도 토큰을 읽음(`components/core/motion.ts`). 그러나 이름만 Carbon이고 값이 다름(아래 질문 4-1) · productive/expressive · 나타남/사라짐 곡선 종류 없음 · 스피너 1.1s · 0.6s · 1s · 1.2s는 토큰 밖 숫자(`components/styles/*.css`의 `kui-flow` · `kui-turn` · `kui-skeleton` · `kui-photo-spin` · `kui-file-any`) | 부분 |
| 글 · 타이포 | 타이포그래피 스케일 토큰 · 가변 글꼴(M3E) · 200% 글 확대(Fluent) | 밀도별 글 넷 `--kui-t` · `s` · `b` · `x`(`tokens.css`) · 굵기 토큰 3(`--kui-weight-title/strong/control`) · 굵기 쓰는 위치 규칙 + `check:weights`(`docs/규칙.md` 4.8 · 5절) · Pretendard 기본, 테마로 바꿈(`docs/글꼴.md`). 글 크기는 모두 px(`tokens.css` · `components/tokens/source.mjs:2` 「(px)」) — 브라우저 기본 글 크기 설정을 따르지 않음 | 부분 |
| 간격 · 밀도 | Fluent 4px 단위 · Carbon spacing | 밀도 셋 × 역할 토큰(`00-공통.md` 3절 · `tokens.css:45-166`) · 간격 단계 `--kui-space-1..9` 4-64(Radix — `tokens.css:14-22`) · 토큰 밖 숫자 검사 `check:token-values`(`규칙.md` 5절) | 있음 |
| 터치 영역 | Fluent 44 · 48 | 최소 24 · 휴대폰에서 키우지 않음(`규칙.md` 3절 규칙 32 · 판정 4A) | 어긋남(사용자 판정으로 정함) |
| 아이콘 | Fluent 크기별 그림 · regular/filled 뜻 · 이름은 모양 · RTL 뒤집기(M2) | 크기 16 · 20 · 24(`docs/기초-나머지.md` 3) · 상태 아이콘 넷과 ×의 위치(`00-공통.md` 4절) · 의존성 `lucide-react` 1.48.0(`package.json:113`). 크기 토큰 없음(`--kui-icon` 0곳) · 채움/선 형태의 뜻 규칙 · 방향 아이콘 RTL 규칙 없음(`ChevronRight` · `ArrowRight` — `components/card/LinkCard.tsx:7` · `Disclosure.tsx:10`) | 부분 |
| 데이터 시각화 | Carbon 범주형 14 · 순차 · 발산 · 경고 · 그래픽 3:1 | 막대 = 강조색 하나(판정 「초록」 — `40-…md:587`) · 차트 색은 `accent · warning · success · danger` 넷(`components/chart/ChartFrame.tsx:18-24`) · 도넛의 색 없는 조각은 강조색 100% → 40%(`components/chart/DonutChart.tsx:69`). 접근성(`role="img"` + 요약 · 숨은 라이브 리전 · 범례 글)은 있음(`40-…md:599`) | 범주형 팔레트 없음 · 도넛은 어긋남 · 접근성은 있음 |
| 글쓰기 · 목소리 | Fluent 목소리 넷 · 마침표 · 링크 글 · 방향 말 피하기 · Carbon Content | 합니다체 · 버튼 · 라벨 마침표 없음 · 쓰는 말 / 쓰지 않는 말 + `check:terms` · 날짜 · 금액 · 범위 표기 · 한 파일 문구(`규칙.md` 4.13 · 3절 규칙 2 · 33 · `components/copy/ko.ts`) | 있음. 다만 목소리 원칙(왜) · 링크 글 · 방향 말 규칙은 찾지 못함 → 부분 |
| WCAG 너머 접근성 | Fluent 320 · 200% 글 · 포커스 잃지 않음 · 명세 주석 · APG | 너비 320 넘침 검사(`scripts/check-common.mjs:148` · `check-browser-items.mjs:238`) · 다이얼로그 닫힌 뒤 포커스(`00-공통.md` 7절 · `규칙.md` 4.10) · 강제 색상 · 동작 줄이기 · APG(`00-공통.md` 1절 3) · 컴포넌트 명세마다 접근성 줄(`docs/명세/10-70`). 글만 200% 확대 테스트는 찾지 못함(확인 못 함) | 있음(글 200%만 확인 못 함) |
| 국제화 · RTL | M2 · Codex · Spectrum 뒤집기 규칙 · Fluent 방향 말 피하기 | 논리 속성(inline) 140곳 대 물리 left/right 8곳(`components/styles/*.css` grep) · `:dir(rtl)` 1곳(`components/styles/nav.css:331`) · 문구를 앱이 통째로 바꿈(`CopyProvider` — `규칙.md` 4.13) · 긴 영문 낱말 넘침 테스트(`00-공통.md` 10절 2). 그러나 숫자 · 날짜 서식이 `ko-KR`로 박힘 11곳(아래 질문 4-4) · 한국어 조사 함수가 문구 파일에 있음(`components/copy/ko.ts:3-16`) · RTL 테스트 없음(`scripts/` grep 0) | 부분 |
| 적응형 배치 | M3 창 크기 등급 · 표준 배치 · Fluent 반응 기법 | 부모 너비 컨테이너 쿼리 · 화면 기준 768 · 1024 · 1280(640은 HeroUI)(`00-공통.md` 8절 · `기초-나머지.md` 8) · 화면 템플릿 목록 · 상세 · 목록 옆 상세 3A · 사이드 영역 320 · 문서 + 패널 반반(`규칙.md` 4.9 · `docs/명세/70-화면-템플릿-동작.md`) · 카드 열 수 규칙 + `check:card-width` | 있음(높이 등급은 없음) |
| 토큰 형식 | Fluent global/alias · Carbon 역할 | DTCG 출력 `components/tokens/tokens.json` · 계약 `contract/openapi.yaml`의 `x-kui-tokens`(`규칙.md` 4.14) | 있음 |

### Inferences
- 레포가 가장 단단한 곳은 「규칙 + 검사」 짝이다(토큰 밖 숫자 · 굵기 · 강조색 면적 · 카드 너비 · 강제 색상 · 320 너비). 레퍼런스가 글로만 적는 것을 기계로 검사한다는 점은 레퍼런스보다 앞선다
- 빈 곳은 대체로 「레퍼런스 셋이 각자 한 갈래를 깊게 판 기초」(Carbon 데이터 시각화 · 모션 갈래, M3 상태 레이어 · 높이 역할, Fluent 높이 단계 · 고대비)에 몰려 있다. 원칙 2(값 = Radix)를 따르다 보니 Radix에 없는 기초는 「근거 없음」이나 HeroUI · 대런 값으로 채워졌다

### Gaps
- 끌기 중(dragged) 모양 규칙이 컴포넌트 명세 안에 있는지는 확인 못 함(50 · 40 명세를 다 읽지 않음)
- 글만 200% 확대(브라우저 글 크기 설정) 테스트가 `scripts/`에 있는지는 확인 못 함 — 「확대」는 `CLAUDE.md` 브라우저 점검 목록에만 이름이 있음
- 도넛 40% 조각이 `surface`와 3:1을 넘는지는 측정하지 않음(확인 못 함)

## 질문 4. 레퍼런스가 필수로 보는데 레포에 없거나 · 일부만 있거나 · 어긋나는 문제(추가 문제 목록)

### Takeaway
레퍼런스 대조로 새로 드러난 문제는 열 가지다. 크기순: ① 모션 토큰이 Carbon 이름을 빌렸으나 값 · 종류가 다르고, 근거 문서끼리 출처가 엇갈림 ② 데이터 시각화 범주형 팔레트가 없고 도넛이 투명도 단계로 범주를 가름 ③ 숫자 · 날짜 서식의 `ko-KR` 고정이 「문구는 앱이 한/영으로 바꾼다」는 자기 명세와 어긋남 ④ 높이 단계 없이 그림자 역할 하나 ⑤ 고대비 테마 · `prefers-contrast` 없음 ⑥ 아이콘 크기 토큰 · 형태의 뜻 · RTL 뒤집기 규칙 없음 ⑦ 글 크기 px ⑧ 사용자 경험 원칙 부재 ⑨ 글쓰기의 링크 글 · 방향 말 규칙 없음 ⑩ 문서 안의 낡은 줄(간격 토큰).

### Cited Findings
1. **모션 — 이름은 Carbon, 값과 종류는 다름(어긋남 · 부분)**
   - 레포 값 fast-01 100 · fast-02 120 · moderate-01 150 · moderate-02 200 · slow-01 300 · slow-02 420ms(`/Users/clarko/Documents/외주/kriedombu-ui/components/styles/tokens.css:23-28`). Carbon 같은 이름은 70 · 110 · 150 · 240 · 400 · 700ms — [Carbon Motion](https://carbondesignsystem.com/elements/motion/overview/). 같은 것은 moderate-01 하나다. 원본 주석이 이를 밝힌다 — 「이름 짓는 법은 Carbon motion 토큰 … 값은 Carbon과 다르다(HeroUI · 데모 · 대런에서 온 값)」(`components/tokens/source.mjs:73-74`)
   - 근거 문서끼리 엇갈린다: `docs/기초-나머지.md` 4는 모션을 「Radix 그대로」로 승인했고, 토큰 원본은 HeroUI · 데모 · 대런 값이라고 적는다(`source.mjs:73-74`)
   - Carbon의 productive/expressive 구분과 standard · entrance · exit 곡선 짝이 없다. 레포 곡선은 `out` · `out-quad` · `out-css` · `enter` 넷이고 사라짐(exit) 곡선이 없다(`tokens.css:29-32`). 스피너 · 스켈레톤의 시간 1.1s · 0.6s · 1s · 1.2s는 토큰 밖 숫자다(`components/styles/*.css` animation 선언)
   - Carbon 「미세 상호작용 90-120ms · ease-out」과 「모션 없이도 상태가 전해져야 함」 — [Carbon Motion](https://carbondesignsystem.com/elements/motion/overview/). 레포는 줄이기에서 모두 뺌(`00-공통.md` 5절)이라 뒤쪽은 있음
2. **데이터 시각화 팔레트(없음) · 도넛 조각 색(어긋남)**
   - Carbon: 서로 관련 없는 범주는 범주형 14색을 정한 순서대로(이웃 대비 최대) · 순차형은 단색 10단계 · 그래픽 요소 3:1 — [Carbon Data viz color palettes](https://carbondesignsystem.com/data-visualization/color-palettes/); [Carbon Color overview](https://carbondesignsystem.com/elements/color/overview/)
   - 레포: 차트 색은 `accent · warning · success · danger` 넷뿐(`components/chart/ChartFrame.tsx:18-24`)이고, 도넛의 색 없는 조각은 「accent 100%에서 40%까지 고르게」(`components/chart/DonutChart.tsx:69`). 범주(관련 없는 몫)를 순차형 단계로 그리는 셈이라 Carbon 규칙과 어긋나고, 낮은 불투명도 조각의 3:1은 확인 못 함. 상태 색(`warning` · `success`)을 범주 색으로 빌려 쓰는 것도 Carbon의 「경고 팔레트는 상태 전용」과 어긋날 수 있다(추정)
   - 원칙 2의 값 출처 Radix Themes에는 차트 팔레트가 없다(확인 못 함 — 이번에 Radix 문서를 열지 않음)
3. **국제화 — 서식 로캘 고정이 자기 명세와 어긋남(어긋남)**
   - 명세: 「컴포넌트 안의 글은 모두 앱이 넣는다(한/영)」(`docs/명세/00-공통.md` 6절)
   - 코드: `toLocaleString("ko-KR")` · `Intl.DateTimeFormat("ko-KR")`가 컴포넌트 안에 박혀 있다 — `components/card/StatTiles.tsx:35` · `components/input/Slider.tsx:40` · `components/input/AmountInput.tsx:82` · `components/input/date-text.ts:50` · `components/chart/chart-math.ts:106` · `components/choice/StatusTabs.tsx:43` · `components/choice/FilterPanel.tsx:42` · `components/choice/FilterChips.tsx:242,249` · `components/table/Pagination.tsx:208`. `AriaRouter`는 `locale` 속성(기본 `ko-KR` — `components/behavior/aria-router.tsx:32`)을 받지만 위 서식들은 그 값을 읽지 않는다(코드만 봄 — 실행 확인 못 함)
   - 레퍼런스: Fluent는 「regardless of ability or locale」 쓸 수 있는 내용, 쉬운 말과 방향 말 피하기를 현지화 준비로 둔다 — [Fluent 2 Content design](https://fluent2.microsoft.design/content-design). RTL: 앞 · 뒤 아이콘을 뒤집고 시간 순서를 오른쪽 → 왼쪽으로 — [Material (M2) Bidirectionality](https://m2.material.io/go/design-bidirectionality)
   - 레포 RTL: 논리 속성이 대부분(140 대 8)이고 `:dir(rtl)` 1곳(`nav.css:331`)뿐이며, RTL 테스트는 없다(`scripts/` grep 0). UI 문구가 한국어 하나라 지금 쓰임에는 문제가 없으나, 「한/영」을 명세로 약속한 이상 서식 로캘은 그 약속 밖에 있다
4. **높이 · 레이어(부분)**
   - Fluent: 그림자 2 · 4 · 8 · 16 · 28 · 64 단계, key + ambient 두 겹, 빛 방향 하나, 색 바탕 위 브랜드 그림자 — [Fluent 2 Elevation](https://fluent2.microsoft.design/elevation). M3: 높이와 뗀 surface container 5단 — [Material blog](https://material.io/blog/tone-based-surface-color-m3). Carbon: 레이어마다 번갈아(라이트) · 밝게(다크) — [Carbon Color overview](https://carbondesignsystem.com/elements/color/overview/)
   - 레포: 그림자 역할 `overlay-shadow` 하나(`components/themes/darren-web.css:73,155`)와 패널마다 따로 적은 값들(`components/styles/*.css` box-shadow — 예: `0 2px var(--kui-space-2) rgb(0 0 0 / 0.12)`). 위로 지는 고정 바 그림자는 「근거 없음」(`docs/명세/50-창-알림-상태.md:240`). 겹친 레이어의 규칙(패널 위 패널 · 다이얼로그 위 메뉴)은 「패널 안에 패널을 넣지 않음 [만든 쪽]」으로 피했다(`docs/명세/40-카드-사진-배치-차트.md:22`). 뜬 패널 · 메뉴 · 토스트 · 다이얼로그의 높이 차례를 정한 단계 토큰은 없다
5. **고대비(부분 · 없음)**
   - Fluent 토큰은 OS 고대비 테마를 받친다 — [Fluent 2 Design tokens](https://fluent2.microsoft.design/design-tokens). Carbon은 고대비용 `$focus-inverse` — [Carbon Color overview](https://carbondesignsystem.com/elements/color/overview/)
   - 레포: 강제 색상 규칙은 있음(`forced-colors` 32곳). `prefers-contrast: more` 대응 0곳(`components/` grep) · 고대비 테마 파일 없음(`components/themes/`). 05는 「다크 · 고대비 사람 눈」을 수동 테스트로 올렸다(`docs/명세/05-정한-것.md:770`)
6. **아이콘(부분)**
   - Fluent: 크기별 그림 · Regular = 길 찾기, Filled = 선택 · 12px은 정보 전용 · 이름은 모양으로 · 문화권 점검 — [Fluent 2 Iconography](https://fluent2.microsoft.design/iconography). M2: 방향 아이콘 RTL 뒤집기, 미디어는 그대로 — [Material (M2) Bidirectionality](https://m2.material.io/go/design-bidirectionality)
   - 레포: 크기 16 · 20 · 24는 정했으나(`docs/기초-나머지.md` 3) 토큰이 없다(`--kui-icon` 0곳). 선 굵기 · 채움 형태의 뜻(선택 = 채움 등) 규칙을 찾지 못함. 방향 아이콘(`ChevronRight` · `ArrowRight` — `components/card/LinkCard.tsx:7` · `components/card/Disclosure.tsx:10`)의 뒤집기 규칙 없음. lucide 버전이 데모(0.544)와 데모 앱(1.48)에서 달라 그림 차이를 「알려진 차이」로 둠(`docs/명세/05-정한-것.md:732`)
7. **글 크기 단위 px(부분)**
   - Fluent: 글 200% 확대에서 잘림 없음 · 400% 확대 = 320px 재배치 — [Fluent 2 Accessibility](https://fluent2.microsoft.design/accessibility)
   - 레포: 글 토큰이 모두 px(`components/styles/tokens.css` · `components/tokens/source.mjs:2`). 320 너비 넘침 검사는 있어 400% 확대 쪽은 덮인다(`scripts/check-common.mjs:148`). 그러나 브라우저 「글자 크기」 설정(줌이 아닌 기본 글 크기)은 px 글에 걸리지 않는다(추정 — 레퍼런스 문장은 「200%에서 잘림 없음」까지만 적음). 휴대폰 글자는 밀도 값 그대로라고 정해 둠(`docs/규칙.md:207` 「아이폰의 확대는 알고 정한 것」)
8. **사용자 경험 원칙(부분)**
   - Carbon 5 · Fluent 4는 원칙마다 이유를 적고(예: Built for focus — 어수선함을 줄여 차분함과 자신감) 결정의 기준으로 쓴다 — [What is Carbon?](https://carbondesignsystem.com/all-about-carbon/what-is-carbon/); [Fluent 2 Design principles](https://fluent2.microsoft.design/design-principles)
   - 레포 원칙은 절차 셋(`CLAUDE.md` 원칙). 판정 · 규칙 35는 개별 결정이고 그것을 묶는 「사용자에게 무엇을 약속하는가」 문장은 찾지 못함
9. **글쓰기 세부(부분)**
   - Fluent: 구체적인 링크 글(「여기를 누르세요」 금지) · 방향 말(위 · 아래 · 왼쪽 · 오른쪽) 피하기 · 그림 · 아이콘의 대체 글 · 제목을 개요처럼 — [Fluent 2 Content design](https://fluent2.microsoft.design/content-design)
   - 레포 `docs/규칙.md` 4.13에서 링크 글 · 방향 말 규칙은 찾지 못함(쓰는 말 표 `scripts/check-terms.mjs`의 `TERMS` 전체는 보지 않음 — 확인 못 함). 목소리 원칙(왜 합니다체인가 등)은 판정 인용만 있음
10. **문서 안의 낡은 줄(어긋남 — 레포 안)**
   - `docs/규칙.md` 2절: 「간격 단계 토큰은 정해졌으나 2026-11-27 이 판의 `components/styles`에는 아직 없습니다 — 생기기 전에는 앞의 셋을 씁니다」. 그러나 `components/styles/tokens.css:14-22`에 `--kui-space-1..9`가 있고, 같은 문서 4.11 끝줄도 그것을 쓰라고 적는다. 앱 개발자 · 에이전트가 2절만 읽으면 간격 단계를 쓰지 않는다
   - `docs/규칙.md` 5절의 「지금」 종료 코드는 2026-11-27 기준이다(머리말에 적힘). 그 뒤 D1-D9가 지났으므로 지금 값인지는 확인 못 함

### Inferences
- 1 · 2 · 4는 「원칙 2(값 = Radix)에 기초가 없을 때 무엇을 고르는가」의 규칙이 비어 있어 생긴 것으로 보인다. Radix에 없는 기초(모션 종류 · 차트 팔레트 · 높이 단계)는 각각 Carbon · M3 · Fluent 가운데 한 곳을 「그 기초의 출처」로 정해 두면 이름 · 값 · 종류가 한 출처에서 온다(추정 · 제안 아님 — 사람이 정할 일)
- 3은 지금 고객(한국어만)에게는 증상이 없지만, 명세의 「한/영」 약속과 코드가 어긋나는 계약 문제라서 다른 것과 성격이 다르다
- 7 · 터치 영역 24(규칙 32)는 레퍼런스와 어긋나지만 사용자가 짚어 정한 것(판정 4A · 8A)이다. 고칠 대상이라기보다 「레퍼런스와 다르게 정한 것」으로 문서에 남아 있는지가 요점이고, 규칙 32 · `규칙.md:207`에 이미 남아 있다

### Gaps
- Radix Themes 3.2.1에 모션 · 차트 팔레트 · 그림자 단계가 실제로 있는지는 이번에 열지 않아 확인 못 함(`기초-나머지.md` 1 · 4는 Radix 그림자 · 모션을 근거로 적음)
- 도넛 40% 조각 대비 · 끌기 상태 모양 · 글 200% 테스트의 유무는 확인 못 함(실행하지 않음 · 레포 읽기만)
- M3 상태 레이어 수치는 Flutter 토큰 파일 버전마다 다르다(focus · pressed 0.12 ↔ 0.10). m3.material.io 원문으로 어느 쪽이 지금 값인지 확인 못 함
