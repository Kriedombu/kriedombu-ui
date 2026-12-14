# Atlassian · Polaris · Primer · Spectrum의 원칙과 기초 — kriedombu-ui 대조

조사일 2026-12-03. 레포는 읽기만 했다(`/Users/clarko/Documents/외주/kriedombu-ui`, master `ba3ad96`). 레포 사실의 근거는 파일 경로로, 웹 사실의 근거는 URL로 적었다. 못 본 것은 「확인 못 함」으로 적었다.

먼저 알아 둘 출처 상태:
- **Polaris의 옛 문서 사이트는 닫혔다.** `polaris.shopify.com/content/error-messages`, `polaris-react.shopify.com/foundations/experience-values`는 모두 301로 `shopify.dev/docs/api/polaris`로 넘어가고, 그 쪽에는 원칙이나 콘텐츠 지침이 없다. Polaris는 이제 "Shopify's unified UI framework built on web components"다 — [shopify.dev/docs/api/polaris](https://shopify.dev/docs/api/polaris). 원칙 · 콘텐츠 지침은 앱 디자인 지침(`shopify.dev/docs/apps/design/...`)으로 옮겨졌다. 이 노트의 「Polaris」 줄은 이 지침을 인용했다
- **Spectrum 문서 홈은 「Spectrum Hub」로 바뀌는 중이다.** `s2.spectrum.adobe.com`은 `spectrum.adobe.com`으로 301 넘어가고 홈에는 원칙이 없다 — [spectrum.adobe.com](https://spectrum.adobe.com/). 옛 `spectrum.adobe.com/page/toast`는 404였다. `spectrum.adobe.com/page/principles`는 살아 있고 원칙 넷(Collaborative 포함 — Spectrum 2의 넷과 같음)이 있다
- Atlassian은 `atlassian.design/llms-content.txt`로 콘텐츠 지침 전체를 한 파일에 낸다 — [atlassian.design/llms-content.txt](https://atlassian.design/llms-content.txt)

## 1. 네 시스템의 원칙은 무엇이고, 어떻게 실행할 수 있게 만들었나

### Takeaway
네 시스템 모두 원칙은 짧은 형용사 몇 개(Spectrum: Rational · Human · Focused · Collaborative, Atlassian: 명료 · 직접 · 전문적이되 다가가기 쉬움)이고, 실행력은 원칙 문장이 아니라 **기초(foundations) 문서 → 패턴 문서 → 토큰 · 린트**의 층에서 나온다. kriedombu-ui는 원칙 셋(「시스템이 정하고 화면이 따른다」 등)과 규칙 35 · 검사 스크립트가 강하지만, 원칙이 **사용자(최종 사용자) 가치**가 아니라 **시스템 운영 규칙**에 가깝다는 점이 다르다.

### Cited Findings
**Spectrum**
- Rational: "Spectrum is based on real-world situations." · "Spectrum is not a rigid set of rules for how to build products" — [spectrum.adobe.com/page/principles](https://spectrum.adobe.com/page/principles)
- Human: "Spectrum places people's needs first." · "It's deeply committed to a high standard of inclusivity, accessibility, honesty, and respect." · "It balances the human needs of utility and joy." — 같은 곳
- Focused: "Spectrum delivers what's needed, when it's needed." · "Every decoration is purposeful and meaningful." · "Every communication touchpoint is relevant." — 같은 곳
- Collaborative: "Spectrum belongs to everyone." · "Spectrum examines from multiple angles, then refines, then repeats. Constantly." — 같은 곳. Spectrum 2 사이트도 "Rational. Human. Focused. Collaborative."를 내건다는 검색 결과 요약 — [s2.spectrum.adobe.com](https://s2.spectrum.adobe.com)(현재 spectrum.adobe.com으로 넘어감 · 원문 직접 확인 못 함)
- 새 홈의 첫 길은 "First stop, foundations" → `/foundations/attention-hierarchy`(주의 위계) — [spectrum.adobe.com](https://spectrum.adobe.com/)

**Atlassian**
- 기초(Foundations) 목록: Tokens("Design tokens are the single source of truth to name and store decisions about the user interface.") · Accessibility · Content("Clear, concise, and conversational language to get teams where they need to go.") · Spacing · Grid · Color · Typography · Iconography · Illustrations · Logos · Elevation · Border · Radius · Motion — [atlassian.design/foundations](https://atlassian.design/foundations/)
- 목소리: "Clear and direct" · "Professional yet approachable", 브랜드 성격 Bold · Optimistic · "Practical, with a Wink". 상황별 어조: 새 사용자 "Be more prescriptive and clear.", 문제 해결 "Be clear and calm.", 성공 "Be celebratory but not overwhelming." — [atlassian.design/content/voice-tone](https://atlassian.design/content/voice-tone)(llms-content.txt 경유)
- 패턴 층: 기초 페이지 탐색에는 「AMP Patterns」(`/amp`) 하나만 보임 — [atlassian.design/foundations](https://atlassian.design/foundations/)

**Polaris(Shopify 앱 디자인 지침)**
- "meet a high bar for design quality" · "Most online store traffic is on mobile, so design for mobile devices first." · "Match the rest of the Shopify admin and put merchant needs ahead of being different for its own sake." · "Build with accessibility best practices so your app works for all merchants and their customers." — [shopify.dev/docs/apps/design](https://shopify.dev/docs/apps/design)
- 실행 장치: Built for Shopify 디자인 요건을 맞추면 "earns preferential treatment in the Shopify App Store" — 강제가 아니라 보상 — 같은 곳 · [Built for Shopify 요건](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements#design)

**Primer**
- 원칙 페이지 본문은 이번에 확인 못 함. 대신 UI 패턴 층(아래 2절)이 액션 지침의 중심이다 — [primer.style notification messaging](https://primer.style/product/ui-patterns/notification-messaging/)

**규칙 · 린트 · 토큰으로 굳히는 법**
- Atlassian: `@atlaskit/eslint-plugin-design-system`(규칙 `ensure-design-token-usage` · `no-unsafe-design-token-usage` · `no-deprecated-apis`) + `@atlaskit/eslint-plugin-ui-styling-standard`(선택이나 "highly recommended") + `@atlaskit/stylelint-design-system`(토큰이 폐기 · 없음 · 대체값 없음인지) — [npm @atlaskit/eslint-plugin-design-system](https://npmjs.com/package/@atlaskit/eslint-plugin-design-system) · [ensure-design-token-usage](https://atlassian.design/components/eslint-plugin-design-system/ensure-design-token-usage) · [npm @atlaskit/stylelint-design-system](https://www.npmjs.com/package/@atlaskit/stylelint-design-system). 문서도 기계가 읽는 형식으로 냄 — [atlassian.design/llms.txt](https://atlassian.design/llms.txt)
- Primer: 토큰 명세 문서 `DESIGN_TOKENS_SPEC.md`(`@primer/primitives`) — [unpkg @primer/primitives](https://unpkg.com/@primer/primitives@11.10.0/DESIGN_TOKENS_SPEC.md). Primer · Polaris의 린트 패키지(eslint-plugin-primer-react · stylelint-polaris)는 이번 검색에서 1차 출처를 찾지 못함

**레포**
- 원칙 셋: ① 시스템이 정하고 화면이 따른다(화면이 고르는 것은 색 값 · 밀도 하나 · 배치 셋) ② 지어내지 않고 레퍼런스에서 고른다(값 Radix · 쓰는 규칙 Carbon · 동작 APG · 접근성 WCAG 2.2 AA · 토큰 DTCG 2025.10) ③ 컴포넌트 모양은 사용자가 하나씩 판정 — `/Users/clarko/Documents/외주/kriedombu-ui/CLAUDE.md` 「원칙」
- 실행 장치: 규칙 35(업계 다섯 대조) + 주제별 사용법 4.1-4.14 + 앱이 어기면 잡는 검사 표(`check:overrides` · ESLint `no-restricted-imports` · `check:terms` · `check:token-values` · `check:common` 등) — `docs/규칙.md` 3 · 4 · 5절. 토큰은 `kriedombu-ui/tokens.json` · 계약 `contract/openapi.yaml`의 `x-kui-tokens` — `docs/규칙.md` 4.14

### Inferences
- 레포의 원칙은 「누가 정하는가(시스템 vs 화면)」와 「근거를 어디서 가져오는가」에 관한 **거버넌스 원칙**이다. 네 레퍼런스가 앞에 두는 **사람 쪽 가치**(Spectrum의 honesty · respect for attention, Atlassian의 clear and calm, Polaris의 merchant needs first)에 해당하는 줄이 레포 원칙에는 없다. 그래서 판정이 엇갈릴 때 「사용자에게 무엇이 나은가」로 가르는 상위 기준이 문서에 없다(추정 — 판정은 사용자가 사례마다 내리고 있음)
- 규칙을 검사로 굳히는 정도는 레포가 Atlassian과 비슷하거나 더 촘촘하다(컴포넌트 오버라이드 · 토큰 밖 값 · 용어 · 해요체까지 스크립트로 잡음). 누락 기능은 검사 쪽이 아니라 **패턴 층 문서**(2절)와 **콘텐츠 기초**(4절)다
- Atlassian의 `llms.txt` · `llms-content.txt`처럼 에이전트가 읽는 한 파일 버전은 레포에 없다(레포는 `docs/규칙.md`가 사람 · 에이전트 겸용). 최근 액션플랜 D10(에이전트 화면 컴포지션 안정화)과 맞닿는 지점

### Gaps
- Primer 「Principles」 페이지 본문은 가져오지 못했다
- Spectrum 2의 「inclusive design」 · 「attention hierarchy」 본문은 가져오지 못했다(옛 `page/` 주소 일부 404)
- Polaris의 옛 「experience values」 원문은 사이트가 닫혀 현재 출처로 인용할 수 없다

## 2. 컴포넌트 위의 「패턴」 층은 무엇이 있고, 레포에 없는 것은 무엇인가

### Takeaway
Primer는 UI 패턴 층이 가장 뚜렷하다(데이터 시각화 · 저하된 경험 · 빈 상태 · 기능 소개 · 폼 · 불러오기 · 이동 · 알림 메시지 · 점진적 노출 · 저장). 레포의 `docs/규칙.md` 4절이 같은 일을 「컴포넌트 고르기 표」로 하지만, **저하된 경험(부분 실패)**, **기능 소개(온보딩)**, **점진적 노출**, **자동 저장 vs 명시 저장**을 다루는 패턴 섹션은 없다.

### Cited Findings
- Primer UI 패턴 목록: Data visualization · Degraded experiences · Empty states · Feature onboarding · Forms · Loading · Navigation · Notification messaging · Progressive disclosure · Saving — [primer.style notification messaging 탐색](https://primer.style/product/ui-patterns/notification-messaging/)
- Primer 저하된 경험: "Don't try to conceal or downplay that something is wrong." 부차 경험만 실패하면 오류 페이지 대신 저하된 페이지, 주 경험(이슈 제목 · 본문)을 못 줄 때만 오류 페이지. 전역 경고 배너(기본 warning), 못 그린 영역은 짧은 오류 글 + 경고 아이콘, 한 페이지 장애 글은 다섯 개 안팎, 사용자가 만든 내용에 일반 빈 상태를 사용하지 않을 때(데이터를 잃었다고 여김), 수 · 배지는 숨김, 전역 헤더는 숨기지 않음, 조용히 UI를 빼지 말 것, "undefined of undefined" 같은 빠진 값을 그리지 말 것, "Never disable an interactive control that is non-functional due to availability issues." — [primer.style degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/)
- Primer 저장: 폼은 명시 저장으로 시작하고 "never mix save patterns in a single form." 텍스트 필드 · 체크박스 그룹 · 라디오 · 기본 select는 명시 저장, 스위치 · segmented control · 단일 드롭다운은 자동 저장. 자동 저장의 「저장됨」 표시가 검증 상태로 오해되지 않게. 저장 버튼은 늘 켜 둠(잘못되거나 안 바뀌어도). 저장 뒤 결과가 화면에 안 보이면 확인을 주되 "On github.com, avoid toasts for now because of known accessibility issues." 실패하면 값을 남기고 무엇이 틀렸는지 알림. 위험한 제출은 확인, 위험한 변경은 저장 뒤 되돌리기 — [primer.style saving](https://primer.style/product/ui-patterns/saving/)
- Primer 불러오기: 1초 미만 표시 없음 · 1-3초 비결정 표시 · 3-10초 가능하면 진행률(결정형) · 10초 넘으면 진행률 + 백그라운드 작업. 스켈레톤은 큰 영역. 스켈레톤 그룹은 한 번만 읽음, `role="status"`는 늘 그려 둔 요소에, 걸러낸 결과는 개수를 읽음, 갱신 중 `aria-busy="true"`. 레이아웃 밀림 금지, 전체 화면 가로막는 로딩 남용 금지, 로딩을 시작한 버튼에 `aria-disabled` 금지 — [primer.style loading](https://primer.style/product/ui-patterns/loading/)
- Primer 빈 상태: 종류 — 아직 안 씀 · 성격상 잠시 빔 · 오류 · 처음 사용자. 첫 줄은 제목 구실, 둘째 줄은 짧고 겹치지 않게, 주요 액션 하나 권장. 오류는 구체적이되 기술적이지 않게("Form could not be submitted. Some required fields were empty."), 모호한 글 · 알기 어려운 오류 코드 금지, 오류 그림은 진지한 경고 아이콘 — [primer.style empty states](https://primer.style/product/ui-patterns/empty-states/)
- Atlassian 메시지 설계(Designing messages): 오류 · 경고 · 성공 · 정보 · 빈 상태 · 기능 소개(feature discovery — 보라 물음표, 스포트라이트 2줄 · 일반 5줄 상한) — [atlassian.design/llms-content.txt](https://atlassian.design/llms-content.txt) · [designing messages](https://atlassian.design/foundations/content/designing-messages)
- Polaris 쪽 패턴 문서는 옛 사이트가 닫혀 현재 출처 확인 못 함. shopify.dev 앱 지침에는 alerts(UX) 문서가 있음 — [shopify.dev alerts](https://shopify.dev/docs/apps/design/user-experience/alerts)

**레포**
- 4절 주제: 4.1 버튼 · 4.2 선택 · 4.3 입력 · 4.4 폼 저장 · 4.5 다이얼로그와 알림 · 4.6 목록과 표 · 4.7 이동 · 4.8 글 · 4.9 화면 템플릿(패널 · 카드 · 사진 · 차트) · 4.10 동작 훅 · 4.11 테마와 밀도 · 4.12 접근성 · 4.13 문구 · 4.14 설치 — `docs/규칙.md` 목차
- 화면 템플릿(목록 · 상세 · 폼 · 설정 · 로그인 · 대시보드) 표가 있음 — `docs/규칙.md` 4.9 · `docs/명세/70-화면-템플릿-동작.md` 「뒤 — 화면 템플릿」
- 오류 화면: `ErrorState`(`page` · `block`) — 조회 실패 · 없는 화면 · 권한 없음 — `docs/규칙.md` 4.5. 글은 404 · 403 · 500 · unknown 넷 — `components/copy/ko.ts` `errorState`
- 저장: 「초안을 저장해 새로고침 뒤에도 남기지 않습니다」, 스위치 · 찜은 「답을 기다리지 않고 바로 바뀌고, 실패하면 앱이 되돌립니다」 — `docs/규칙.md` 4.4 · 4.2
- 컴포넌트 폴더: `app-common behavior button card chart choice copy core input layout nav next notice overlay photo status styles table text theme themes tokens` — `components/`

### Inferences — 레포에 없거나 일부만 있는 패턴
1. **저하된 경험(부분 실패) 패턴 없음.** `ErrorState block`은 있으나 「한 화면에서 일부 데이터만 실패할 때 무엇을 숨기고 · 무엇을 남기고 · 몇 개까지 보이는가」, 「사용자가 만든 내용이 안 불리면 빈 상태로 그리지 않는다」, 「수 · 배지는 숨긴다」, 「전역 헤더는 숨기지 않는다」 같은 Primer 줄에 대응하는 규칙이 `docs/규칙.md`에 없다. `CountBadge`는 「0이면 그리지 않음」만 있다(`docs/규칙.md` 4.5) — 「모름」과 「0」을 가르는 규칙이 없다. 빈 화면과 실패 화면이 섞일 위험(데이터 손실 오해)이 가장 큰 누락 기능이다
2. **명시 저장 · 자동 저장을 한 폼에 섞지 말라는 규칙 없음.** 레포는 폼 저장(`useSave`)과 즉시 적용(`Switch` · `SaveToggle`)을 각각 정했지만, 한 폼 안에서 둘을 섞는 것을 막는 줄이 없다. 자동 저장의 「저장됨」 표시 규칙도 없다
3. **불러오기 단계가 Primer와 다르다.** 레포 규칙 20은 1초 안 표시 없음 · 1-4초 스피너 · 4초 넘으면 스켈레톤 — `docs/규칙.md` 3절 20. Primer는 3초 넘으면 **진행률(결정형)**, 10초 넘으면 백그라운드 작업을 권한다. 레포는 「오래 걸리는 일」에 `ProgressBar` · `BusyNote`를 갖고 있으나(4.5) 시간 기준으로 진행률을 고르게 하는 줄이 없고, 「4초 넘으면 스켈레톤」은 진행을 알 수 있는 일에도 스켈레톤을 쓰게 읽힐 수 있다. 「걸러낸 결과는 개수를 읽어 준다」 · 「`aria-busy`」 줄도 규칙 문서에서 확인 못 함
4. **기능 소개 · 온보딩 · 점진적 노출 패턴 없음**(Primer Feature onboarding · Progressive disclosure, Atlassian feature discovery). 레포에는 `Disclosure`(펼치기)라는 컴포넌트는 있지만 「언제 숨기고 언제 펼쳐 두는가」의 패턴 줄은 4.9에 「펼치는 카드를 좁은 너비에서만 접으려면」 정도다
5. **빈 상태의 종류 구분이 얇다.** 레포는 「없음 · 조건에 맞는 것 없음 · 없는 페이지」 셋을 `EmptyState` 하나로, 모양(왼쪽 + 점선)과 「다음 액션을 줌」을 정했다 — `docs/규칙.md` 3절 19 · 4.5. Atlassian은 종류마다 어조(처음 = 북돋움 · 일을 끝냄 = 축하 · 결과 없음 = 담담)를, Primer는 처음 사용 · 잠시 빔 · 오류를 나눈다. 레포에는 종류별 글 규칙(제목이 상태를 말하는가 · 액션을 말하는가, 제목을 본문에서 되풀이하지 않기)이 없다. 빈 상태 글은 앱 담당이라 앱마다 갈릴 수 있음(추정)

### Gaps
- Primer Forms · Feature onboarding · Progressive disclosure · Navigation 패턴 본문은 가져오지 못했다
- Atlassian 패턴 층(AMP Patterns) 내용은 확인 못 함
- Polaris 패턴(옛 polaris.shopify.com/patterns)은 사이트가 닫혀 현재 버전을 확인 못 함

## 3. 피드백 컴포넌트(배너 · 토스트 · 인라인 메시지 · 다이얼로그) 고르기 지침과 레포 대응

### Takeaway
네 시스템은 「결정이 필요하거나 계속 보여야 하면 토스트가 아니다」에 모두 동의하고, Primer는 한 걸음 더 나가 **github.com에서는 토스트를 쓰지 않고**(접근성 문제) 성공은 웬만하면 **따로 알리지 않거나 동작 가까이 인라인 메시지**로 준다. 레포는 「토스트를 쓰지 않는 때」(규칙 17)와 컴포넌트 고르기 표(4.5)가 있어 대응은 갖췄지만, **성공을 늘 토스트 3초로** 주는 것이 Primer · Spectrum과 어긋나고, **원인 모름 오류 · 긴 작업 결과 · 다이얼로그 안 오류의 위치**를 가르는 결정 흐름이 없다.

### Cited Findings
- Primer 메시지 셋(눈에 띄는 순): 시스템 갱신(사용자 아닌 GitHub 발 — 해결될 때까지 못 닫음) · 피드백(사용자 동작의 결과 — 페이지 · 섹션 맨 위 Banner 또는 동작 가까이 InlineMessage, 폼 검증은 InlineMessage + 여러 필드가 틀리면 Banner) · 알아 둘 것. 상태 info · warning · critical · success("Use success messaging sparingly") · unavailable · upsell. 다이얼로그 안의 결과는 다이얼로그를 닫고 페이지 배너로 보내지 말고 다이얼로그 헤더 아래 전폭으로. "Place Banners in close proximity to where the interaction occured." 결정 흐름: 성공이 화면에 보이면 따로 보이는 메시지 없음(화면 읽기에는 알림) · 저장 버튼 결과는 그 버튼 옆 InlineMessage · 원인 아는 오류 중 끌어 놓기 실패는 오류 다이얼로그 · 긴 작업은 진행 배너를 결과 메시지로 바꿈 · 페이지를 떠날 수 있으면 알림 시스템 · 원인 모르는 오류가 주 작업에 결정적이면 오류 다이얼로그, 아니면 가까운 Banner/InlineMessage — [primer.style notification messaging](https://primer.style/product/ui-patterns/notification-messaging/)
- Primer 저장: "On github.com, avoid toasts for now because of known accessibility issues." — [primer.style saving](https://primer.style/product/ui-patterns/saving/)
- Shopify: 토스트는 짧은 확인만("Use toasts for only short messages that confirm an action.") · "Avoid toasts for error messages, except for persistent errors such as connection errors." · 위 가운데 · "Make toast messages three words or fewer." 배너는 닫을 때까지 남음, 성공 배너는 "Only use success banners when feedback is delayed, persistent, or has a call-to-action (CTA). Otherwise, use toasts." · "Dismissed banners shouldn't display again within the same user session." 필드 오류는 필드 바로 아래, "Wait until the keyboard focus moves away from the field, and then display the error." 모달: "Avoid using modals to handle error messages."(모달 자신이 오류일 때만) — [shopify.dev alerts](https://shopify.dev/docs/apps/design/user-experience/alerts)
- Atlassian: 플래그(왼쪽 아래 · 내용 위에 뜸)는 확인 · 알림 · 인지. "For critical messaging about loss of data or functionality use banners." · "To alert users that important information is available or an action is required use an inline message." · "For critical messaging that requires immediate action, use a modal dialog." · "Never use auto dismiss flags for any critical warning or error messages" · "Never use dismissible and non-dismissible flags in a stack." · "When a modal is active, flags should always be visible above the modal." · 동작 링크 최대 둘 · 제목 h2 — [atlassian.design flag usage](https://atlassian.design/components/flag/usage)
- Spectrum: 알림 배너(alert banner)는 연결 문제 · 구독 만료 같은 시스템 수준 신호 — [spectrum.adobe.com/page/alert-banner](https://spectrum.adobe.com/page/alert-banner)(검색 요약 경유 · 원문 직접 확인 못 함). 여러 입력 오류는 폼 · 섹션 맨 위 in-line alert 하나로 모음 — [spectrum.adobe.com/page/form-errors](https://spectrum.adobe.com/page/form-errors)(검색 요약 경유). Spectrum Web Components 토스트는 "messages are visible for a minimum of 6 seconds" — [opensource.adobe.com spectrum-web-components toast](https://opensource.adobe.com/spectrum-web-components/components/toast/)(검색 요약 경유)

**레포**
- 규칙 15: 토스트 **3초, 위험은 닫을 때까지 · 웹 꼴 3개 · 어드민 꼴 2개**(제안 4초를 판정이 바꿈). 규칙 16: 웹 아래 가운데 카드 · 어드민 위 가운데 필. 규칙 17: 결정이 필요하거나 계속 보여야 하는 것은 토스트 아님 → `Alert` · `CommandResult`, 실행 취소는 `UndoList`. 규칙 18: 경고 · 오류 본문 알림에 닫기 없음 — `docs/규칙.md` 3절
- 4.4: 「성공은 토스트 · 폼을 밀지 않음 → 실패 · 거절은 폼 위 알림, 값은 그대로」, 「성공 알림을 폼 위에 띄워 폼을 밀지 않습니다」 — `docs/규칙.md` 4.4
- 4.5: 「링크가 있어도 같은 시간(판정 「다시 전부 3초」)」, 마우스 · 포커스 · 창 숨김에 멈춤, `notify.danger`는 닫을 때까지 — `docs/규칙.md` 4.5
- 화면 맨 위 한 줄 안내 `Banner variant="strip"`, 큰 알림 하나 `Banner variant="block"` — `docs/규칙.md` 4.9(4.5 표가 아니라 화면 템플릿 섹션에 있음)
- 결과 `role="status"` · 오류 `role="alert"` · 두 번 읽지 않기 — `docs/규칙.md` 4.12 · `docs/명세/50-창-알림-상태.md` 「라. 두 번 읽지 않기」

### Inferences — 빠짐 · 일부 · 어긋남
1. **어긋남 — 성공을 늘 토스트로.** 레포는 폼 저장 성공을 토스트로 고정한다(4.4). Primer는 성공 메시지를 아껴 쓰고, 결과가 화면에 보이면 보이는 메시지 없이 화면 읽기 알림만, 아니면 저장 버튼 옆 인라인 메시지를 권하며 토스트는 접근성 문제로 피한다. 레포의 근거(「폼이 아래로 밀릴 필요가 없어」 판정)는 레이아웃 밀림인데, Primer의 「버튼 옆 InlineMessage」는 폼을 밀지 않는 다른 답이다. 「결과가 이미 화면에 보이면 토스트도 생략」 줄이 레포에 없다
2. **어긋남(일부) — 3초 고정 · 링크 있어도 3초.** Spectrum Web Components는 최소 6초, Atlassian은 결정적 경고 · 오류에 자동 닫힘 금지. 레포는 위험(`danger`)만 닫을 때까지 두고, 경고(`warning`)는 3초에 사라진다 — Atlassian 「critical warning」 줄과 어긋난다. 링크가 든 토스트도 3초 — 키보드 사용자가 닿기 전에 사라질 수 있음(멈춤 조건이 「초점이 안에 있을 때」라 닿기 전에는 멈추지 않음 — 추정). WCAG 2.2.1(시간 조절)과의 관계를 규칙 문서에 적은 줄 확인 못 함
3. **빠짐 — 결정 흐름.** 레포 4.5 표는 「이럴 때 이 컴포넌트」 한 단계뿐이다. Primer처럼 ① 원인을 아는가 ② 주 작업에 결정적인가 ③ 사용자가 페이지를 떠날 수 있는가(긴 작업) ④ 다이얼로그 안에서 난 오류인가로 가르는 흐름이 없다. 특히 **다이얼로그(`FormDialog`) 안에서 실패하면 다이얼로그 헤더 아래에 얼럿을 둔다** 같은 위치 규칙, **긴 작업의 진행 → 결과 메시지 바꿔 끼우기** 규칙을 규칙 문서에서 확인 못 함
4. **빠짐 — 시스템 발 알림의 수명.** Primer 「시스템 갱신은 해결될 때까지 못 닫음」, Shopify 「닫은 배너는 같은 세션에 다시 안 띄움」에 해당하는 `Banner`의 닫기 · 다시 보이기 규칙이 4.5에 없다(4.9에 모양만)
5. **빠짐 — 오류에 모달 쓰지 않기.** Shopify는 오류를 모달로 다루지 말라고, Atlassian은 즉시 액션이 필요한 결정적 메시지만 모달로 하라고 한다. 레포는 확인 다이얼로그(`ConfirmDialog`)의 쓰임은 정했지만 「오류 알림에 모달을 쓰지 않는다」 줄은 확인 못 함
6. **맞음.** 결정 필요 · 계속 보일 것은 토스트 아님(규칙 17), 경고 · 오류 본문 알림은 못 닫음(규칙 18 — Primer 시스템 갱신 · Shopify 인라인 「해결될 때까지」와 같은 방향), 여러 필드 오류는 맨 위 요약(`ErrorSummary` — Spectrum form errors · Primer 「여러 필드면 Banner」와 같음), 실패 시 값 유지(Primer saving과 같음), 제출 버튼을 막지 않음(규칙 10 — Primer saving과 같음)

### Gaps
- Spectrum 2 toast · in-line alert의 현재 문서(새 Hub 주소)는 가져오지 못했다. 6초 최소값은 Spectrum Web Components 문서의 검색 요약이며 Spectrum 2 디자인 문서 원문은 확인 못 함
- Atlassian section message의 쓰임 줄은 flag 문서에 없어 확인 못 함
- Primer 「Accessible notifications and messages」 문서는 가져오지 못했다

## 4. 콘텐츠 디자인 규칙과 레포 문구 규칙(`components/copy/ko.ts` · 합니다체 · 물결 없음) 비교

### Takeaway
레퍼런스의 콘텐츠 기초는 **목소리(불변) vs 어조(상황별)**, **한 개념 한 낱말**, **오류 = 무슨 일 + 다음 액션 · 탓하지 않기 · 사과 남발 금지**, **빈 상태 = 이유 + 다음 길**, **현지화를 염두에 둔 쉬운 말**, **날짜 · 시간 · 수 · 범위 표기**를 문서로 정한다. 레포는 문체(합니다체) · 쓰는 말 표(`TERMS`) · 표기(날짜 · 금액 · 범위 · 빈 값)를 정하고 검사까지 붙여 표기 · 용어는 촘촘하지만, **어조를 상황별로 바꾸는 지침**, **오류 · 경고 · 성공 · 빈 상태 글의 구조 규칙**, **상대 시간 · 시각 표기**, **글 길이 상한**이 없다.

### Cited Findings
- Shopify: "Voice refers to aspects of writing that are consistent across all contexts and audiences." · "Tone can change based on the audience and their current context." · "Adjust your tone to the merchant's situation: an error message calls for a more direct tone than an onboarding tip." · 미국 7학년 읽기 수준 · 전문어 피하기 · "Use a single noun, verb, or phrase to describe a specific thing, action, or concept." · "Avoid using multiple synonyms…" · CTA는 강한 동사로 시작 · "Spell out words instead of using symbols or abbreviations." · "Give merchants enough information to make the right decision on their own." — [shopify.dev content](https://shopify.dev/docs/apps/design/content) · [voice and tone](https://shopify.dev/docs/apps/design/content/voice-and-tone) · [grammar and mechanics](https://shopify.dev/docs/apps/design/content/grammar-and-mechanics)
- Atlassian 오류: 문제가 생겼고 다음에 무엇을 할지 알림, 경고는 동작 전 · 오류는 동작 뒤. 원인을 모르면 "don't make one up – just say that something's gone wrong and offer a solution". 1-2문장. "Saying "sorry" in error messages can make the situation worse" — [atlassian.design writing error messages](https://atlassian.design/content/writing-guidelines/writing-error-messages) · [error messages](https://atlassian.design/foundations/content/designing-messages/error-messages)(검색 요약 경유)
- Atlassian 경고: "Inform, but don't alarm." 이미 일어난 일은 경고가 아니라 오류. 오류: "Explain the problem and provide people with a next step or an alternative." 탓 · 전문어 피함. 성공: 잦은 메시지는 짧게, 큰 동작 뒤에는 조금 더 밝게 — [atlassian.design flag usage](https://atlassian.design/components/flag/usage)
- Atlassian 빈 상태: "Include the reason for the empty state and where they can go next." · "If there is nothing for them to do, celebrate finishing a task." · "Avoid repeating content from the title." · 피할 예 "Nothing here," "No data found." — [atlassian.design empty state](https://atlassian.design/foundations/content/designing-messages/empty-state) · [llms-content.txt](https://atlassian.design/llms-content.txt)
- Atlassian 문법: 문장 첫 글자만 대문자 · 제목 · 툴팁 · 필드 설명 · 메뉴 이름에 마침표 없음 · 느낌표 피함 · 「i.e., e.g., etc., &」는 "are not localization friendly" · 내부 약어를 고객 글에 쓰지 않음 · 범위는 대시 대신 "to" · "6 of 10 users" 형식 · 1,000부터 쉼표 · 로딩에 말줄임표 쓰지 않음 — [atlassian.design language and grammar](https://atlassian.design/content/language-and-grammar)(llms-content.txt 경유)
- Atlassian 날짜 · 시간: 숫자만의 날짜는 피하고 꼭 쓰면 ISO 8601("2021-05-23"), 정시는 ":00" 생략, 정오 · 자정은 낱말로, 상대 시간 "Yesterday" · "X days ago (2-7 days)" · "In X hours" — [atlassian.design date-time](https://atlassian.design/content/date-time)(llms-content.txt 경유)
- Atlassian 포용 언어: 사람 먼저 말하기 · 쉬운 말 · 전문어 · 은유 · 관용구 빼기 · "Click here…" 대신 "Learn more about accessibility features" — [atlassian.design inclusive writing](https://atlassian.design/content/inclusive-writing)(llms-content.txt 경유)
- Primer 빈 상태 오류 글: 구체적이되 기술적이지 않게, 모호한 글 · 알기 어려운 오류 코드 피하기 — [primer.style empty states](https://primer.style/product/ui-patterns/empty-states/)
- Spectrum: 오류 글의 독자는 넓어 독자 · 맥락에 따라 말을 바꿈, 사용자 · 직원의 잘못을 탓하는 글을 나쁜 예로 듦 — [spectrum.adobe.com/page/writing-for-errors](https://spectrum.adobe.com/page/writing-for-errors)(검색 요약 경유)

**레포**
- 합니다체 · 버튼 · 라벨에 마침표 없음 · 쓰는 말(필터 · 선택 · 페이지 · 삭제 · 실행 취소 · 변경 · 홈으로 · 검색 · 업로드 · 새로고침 · 등록일 · 수정일 · 접수일시) · 범위는 하이픈 「10 - 20」 · 물결 금지 · 날짜 2026.11.25 · 기간 2026.11.25 - 2026.11.30 · 금액 1,234,567원 · 빈 값 「—」 · 이름 괄호 『』 · 같은 뜻의 수는 같은 자릿수 · 해요체 금지 · 버튼 글을 길게 · 괄호 설명 금지 · 가벼운 말 금지 · 고객 화면에 내부 용어 금지 — `docs/규칙.md` 4.13 · 3절 27 · 28 · 33
- 기본 글 한 곳 `components/copy/ko.ts`(588줄) · 앱은 `CopyProvider`로 통째로 바꿈 · 받침 따라 조사를 고르는 `josa()` · 수는 `toLocaleString("ko-KR")` — `components/copy/ko.ts` 1-17줄
- 오류 글 예: `errorState["500"]` 「잠시 문제가 생겼습니다」 / 「다시 시도해도 같으면 관리자에게 알려 주십시오.」 · `403` 「이 페이지를 볼 권한이 없습니다」 / 「관리자에게 권한을 요청해 주십시오.」 · `command.failed` 「처리하지 못했습니다」 / 「잠시 뒤 다시 시도해 주십시오.」 · `errorSummary.title` 「입력을 확인해 주십시오 (n)」 · `errorState.prefix` 「오류 {code} — 」 — `components/copy/ko.ts` 503-532줄. 「죄송」은 0건
- 검사: `scripts/check-terms.mjs` — 옛 말 → 쓸 말(`TERMS`), 컴포넌트 파일의 UI 문구 0, 문구 파일의 해요체 끝맺음 0. 단 머리말 주석 ③이 「~해 주세요 · ~하세요 같은 청하는 꼴은 씀」이라 하고 정규식(110줄)에 「세요」가 없다 — `scripts/check-terms.mjs` 8 · 103-116줄

### Inferences — 빠짐 · 일부 · 어긋남
1. **빠짐 — 어조 지침.** 레포는 문체(합니다체) 하나만 정했고, 상황별 어조(오류는 차분하고 직접 · 처음 사용은 북돋움 · 성공은 짧게)를 가르는 줄이 없다. 「가벼운 말 금지」(4.13)는 어조의 한쪽 끝만 막는다
2. **빠짐 — 메시지 종류별 글 구조.** 오류 = 「무슨 일 + 다음 액션」, 원인 모르면 지어내지 않기, 1-2문장, 경고 = 동작 전 · 결과 설명, 빈 상태 = 이유 + 다음 길 · 제목 되풀이 금지 같은 **템플릿**이 `docs/규칙.md` 4.13에 없다. 레포의 기본 글은 대체로 이 템플릿을 따르지만(500 · 403 · command.failed 모두 다음 액션 있음, 사과 없음 — 확인), 규칙이 아니라 사례라 앱 글(빈 상태 글 · 오류 원인 글은 앱 담당)에는 걸리지 않는다
3. **일부 — 「한 개념 한 낱말」.** `TERMS` 표와 `check:terms`가 Shopify의 「한 낱말, 동의어 금지」를 검사로 굳혔다. 레퍼런스보다 강한 지점. 다만 표는 「옛 말 → 쓸 말」 형식이라 **새 동의어**(표에 없는 말)는 걸리지 않는다(추정)
4. **어긋남(낮음) — 검사와 규칙의 범위 차이.** 규칙은 「해요체를 쓰지 않습니다」인데 검사 주석은 「~해 주세요」를 허용하고 정규식도 「세요」를 잡지 않는다. 기본 글은 「주십시오」로 통일돼 있어 지금 결함은 아니나(확인), 앱 글에 「입력해 주세요」가 들어와도 검사가 통과한다. 합니다체의 청하는 형태를 「~해 주십시오」로 정할지 「~해 주세요」를 허용할지 규칙 문서에 없다
5. **빠짐 — 시각 · 상대 시간 · 수의 단위 규칙.** 날짜 · 기간 · 금액 · 빈 값은 정했으나, 시각(오전/오후 · 24시간), 상대 시간(「어제」 · 「3일 전」 — 며칠까지 상대로 쓰는가), 「n개 가운데 m개」 형식, 큰 수 줄임(만 · 억), 백분율 · 소수 자릿수 규칙은 4.13에서 확인 못 함. 「같은 뜻의 수는 같은 자릿수」(남은 시간 04분) 한 줄만 있다
6. **참고 — 범위 · 날짜 표기의 선택.** Atlassian은 범위에 대시 대신 낱말("to")을, 숫자만의 날짜 대신 ISO를 권한다(영어 기준). 레포는 하이픈 범위 · 점 날짜로 정했고 판정 근거(여쭘-2)가 있다. 한국어에서 하이픈 범위는 빼기 · 전화번호와 헷갈릴 수 있는데, 화면 읽기가 「10 - 20」을 어떻게 읽는지(「10 빼기 20」 등) 검사한 기록은 확인 못 함
7. **빠짐 — 글 길이 상한.** Shopify 토스트 「세 낱말 이하」, Atlassian 오류 1-2문장 · 스포트라이트 2줄 · 일반 5줄처럼 수로 정한 상한이 레포에는 없다(「버튼 글을 길게 쓰지 않습니다」만)
8. **빠짐 — 링크 글.** Atlassian 「여기를 누르세요」 금지 · 목적지를 말하는 링크 글 줄이 레포 4.13에 없다

### Gaps
- Primer의 콘텐츠(글쓰기) 지침 페이지는 이번에 가져오지 못했다
- Spectrum 2의 voice · grammar 문서(새 Hub 주소)는 확인 못 함
- Polaris의 옛 콘텐츠 문서(numbers · dates · currency)는 닫혀 현재 출처가 없다

## 5. 그 밖의 기초 — 접근성(체크리스트 너머) · 국제화 · 데이터 시각화 · 폼 · 개인정보 · 규칙화 — 와 레포 누락 기능

### Takeaway
레포는 WCAG 2.2 AA 체크 항목(대비 · 24 · 포커스 · 키보드 · 동작 줄이기)과 브라우저 검사가 강하다. 레퍼런스가 「체크리스트 너머」로 요구하는 것 — **인지 장애를 위한 쉬운 말**, **차트의 표 대안**, **현지화 가능한 글 구조** — 과 **개인정보 · 안전 패턴**이 레포에 없거나 얇다.

### Cited Findings
**접근성(체크리스트 너머)**
- Atlassian: "Avoid placeholder text and never use it for critical information." · "Never rely on color alone for state." · "Include a legend for required fields" · 인지 장애에 "Use clear, easy-to-navigate design and plain language." · "Provide multiple ways to dismiss or close elements." — [atlassian.design/foundations/accessibility](https://atlassian.design/foundations/accessibility)(llms-content.txt 경유)
- Primer 저하된 경험: 가용성 때문에 안 되는 컨트롤을 비활성으로 두지 않음, 툴팁은 포커스 받는 요소에만, 비활성 같은 버튼 글도 대비 충족 — [primer.style degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/)
- Primer 불러오기: 모션 민감 사용자를 위해 크고 화려한 애니메이션 피함 · 동작 줄이기 존중 — [primer.style loading](https://primer.style/product/ui-patterns/loading/)

**국제화 · 현지화**
- Atlassian: 현지화를 염두에 두고 은유 · 관용구 피하기, 짧은 말 · 일상어, 맥락 의존 용어 피하기, 「i.e. · e.g. · etc. · &」 금지(현지화 불리). 글 늘어남(text expansion)은 다루지 않음 — [atlassian.design llms-content.txt](https://atlassian.design/llms-content.txt)
- Shopify: 기호 · 약어 대신 낱말로 — [shopify.dev content](https://shopify.dev/docs/apps/design/content)

**데이터 시각화**
- Primer: "For many chart types, users should be able to preview the data in a table and download the data in a CSV format." · 축 라벨은 기본으로 붙이고 제목 없이도 이해되게 · 색만으로 구분하지 않음("any chart needs to use more than only color to differentiate items") · 표시는 배경 대비 3:1, 축 글 4.5:1 · 둘째 선부터 다른 선 형태 · 다른 마커(원부터) · 데이터 둘 이상이면 범례(직접 라벨이면 생략) · 단위 표시 · 선 다섯 · 누적 영역 다섯 · 막대 열 · 그룹 막대 네 범주 × 여섯 그룹 · 파이 · 도넛 다섯 조각(나머지는 「기타」) · 도넛 · 스파크라인은 새로 만들 수 없음 — [primer.style data visualization](https://primer.style/product/ui-patterns/data-visualization/)

**폼**
- Shopify: 필드 오류는 필드 바로 아래, 포커스가 필드를 떠난 뒤 — [shopify.dev alerts](https://shopify.dev/docs/apps/design/user-experience/alerts)
- Primer: 저장 버튼은 늘 켜 둠, 한 폼 한 저장 버튼, 실패 시 값 유지 — [primer.style saving](https://primer.style/product/ui-patterns/saving/)

**개인정보 · 안전**
- 네 시스템에서 「개인정보 · 민감 정보 가림 · 안전」 패턴 문서를 이번 조사에서 찾지 못했다(아래 Gaps)

**규칙화(린트 · 토큰)** — 1절 참고

**레포**
- 접근성: WCAG 2.2 AA, 포커스 링 · 고정 헤더 아래 포커스 가림 방지 · `role="status"`/`alert` · 동작 줄이기 · `title`만으로 정보 금지 · 24 · 처리 중 버튼을 `isDisabled`로 바꾸지 않음 — `docs/규칙.md` 4.12. 자리 표시자만으로 형식을 알리지 않음(규칙 7), 색 · 아이콘 · 글 가운데 둘 이상(규칙 31) — `docs/규칙.md` 3절. 브라우저 검사 `check:common`(axe · 넘침 · 포커스 · 24 · 강제 색상) — `docs/규칙.md` 5절
- 국제화: 「컴포넌트 안의 글은 모두 앱이 넣는다(한/영)」 — `docs/명세/00-공통.md` 6. 그러나 `AriaRouter · Locale`은 「로캘을 한국어로 고정합니다」(`locale` 기본 `ko-KR`) — `docs/명세/70-화면-템플릿-동작.md` 100. `dateText`는 ISO 글의 「-」를 「.」로 바꾸는 문자열 처리(`Intl.DateTimeFormat` 아님) — `components/input/date-text.ts` 20-21줄. `josa()`는 한국어 받침 전용 — `components/copy/ko.ts` 4-17줄. `<html lang="ko" …>` 기본 — `docs/규칙.md` 499줄. 쓰기 방향(RTL · `dir`) 언급은 `docs/명세/00-공통.md` · `docs/규칙.md`에서 0건(grep)
- 데이터 시각화: `ChartFrame`은 `figure` → `figcaption`(제목 + 요약) → SVG(`role="img"` + `title`, `aria-describedby` = 요약), 선택 바뀌면 `aria-live="polite"`로 「이름 값」, 범례는 `ul` + 글 + 값, 막대 강조색 4.5 이상(네 테마), 키보드 ← → Home End Esc, 데이터 없음은 앱이 `EmptyState`로 — `docs/명세/40-카드-사진-배치-차트.md` 97절(571-600줄). 표 대안 · CSV 내려받기 줄은 97 · 98 · 99절에서 grep 0건
- 폼: 라벨 위 · 오류는 필드 아래 도움말 대신 · 낼 때 전체 검사 + 형식만 필드를 떠날 때 · 제출 버튼 막지 않음 · 큰 폼은 `ErrorSummary` · 이탈 확인 — `docs/규칙.md` 3절 5-10 · 34 · 4.4
- 개인정보 · 안전: `PasswordField` 보임/가림(보기 버튼 `aria-pressed`) — `docs/명세/20-입력.md` 24절 438줄. 이름을 쳐야 지우는 확인(`ConfirmDialog confirmText`) — `docs/규칙.md` 4.5. 계좌 · 전화 · 주소 같은 민감 값의 표시 가림(마스킹) 규칙은 `docs/명세/` · `docs/규칙.md` grep에서 찾지 못함(「가림」 검색은 비밀번호 · 무관한 낱말만)
- 규칙화: 3 · 5절의 검사 표(컴포넌트 오버라이드 · 토큰 밖 값 · 용어 · 해요체 · 굵기 · 강조색 면적 · 중복 설치 없음 · 계약) — `docs/규칙.md` 5절. 토큰 `tokens.json`(DTCG) — `docs/규칙.md` 4.14

### Inferences — 빠짐 · 일부 · 어긋남
1. **빠짐 — 차트의 표 대안.** 레포 차트는 요약 글 + 키보드 + 읽어 주기가 있어 Primer보다 상호작용 접근성은 촘촘하지만, Primer가 기본으로 요구하는 **「데이터를 표로 보기 · CSV 내려받기」** 대안이 없다. 차트 종류별 계열 수 상한(선 다섯 · 도넛 다섯 조각 · 막대 열)과 **색 말고 다른 구분**(선 형태 · 마커 모양) 규칙도 없다 — 레포 `AreaChart` · `DonutChart`에 여러 계열이 들어오면 색으로만 갈릴 수 있음(추정 · 컴포넌트 코드 미확인). Primer는 도넛을 새로 만들지 말라고까지 하는데 레포는 `DonutChart` · `RadarChart`를 둔다 — 판정으로 정한 것이나 「언제 쓰지 않는가」 줄은 97절의 「비율은 98」 정도
2. **어긋남 — 「한/영」과 한국어 고정.** 00-공통 6은 글을 앱이 바꿔 한/영을 쓸 수 있다고 하지만, 로캘(`ko-KR` 고정) · 날짜 형식(문자열 바꿈) · 조사 함수 · 수 형식(`ko-KR`)이 한국어에 묶여 있어 글만 바꿔서는 영어 화면이 완성되지 않는다(추정 — `Locale`이 `locale` 속성을 받는 것은 명세에 있음). 국제화를 범위 밖으로 둘지, 「글 · 로캘 · 날짜 · 수 형식을 한 세트로 바꾸는 법」을 정할지 결정 기록이 `docs/decisions.md`에 있는지는 확인 못 함
3. **빠짐 — 글 늘어남 · 쓰기 방향.** 영어 등으로 바뀔 때 버튼 · 배지가 늘어나는 것(레포는 「배지 한 줄 · 꺾지 않음」, 「버튼 글 길이 고정 너비」 등 한국어 길이를 전제한 규칙이 많음)과 RTL을 다룬 줄이 없다. 레퍼런스(Atlassian)도 글 늘어남은 다루지 않으므로 이 항목은 레퍼런스 근거가 약하다
4. **빠짐 — 인지 접근성.** Atlassian은 인지 장애를 위해 쉬운 말을 접근성 항목으로, Shopify는 읽기 수준 기준(7학년)을 둔다. 레포 4.12는 감각 · 운동 · 키보드 항목뿐이고 쉬운 말 · 읽기 수준 줄이 없다(4.13의 「가벼운 말 금지」는 반대 방향의 격식 규칙)
5. **빠짐 — 개인정보 · 안전 패턴.** 어드민(B2B 주문) 화면이 다룰 계좌(`BankField`) · 주소(`AddressFields`) · 전화 · 사람(`Avatar`) 정보의 **가림 표시**, 복사 버튼(`CopyButton`)으로 민감 값을 복사할 때의 안내, 인쇄(`PrintButton`) 때 민감 필드 숨김, 세션 만료 · 재인증 패턴이 규칙 · 명세에서 확인되지 않는다. 다만 네 레퍼런스에서도 이 주제의 1차 문서를 찾지 못해 「레퍼런스가 필수로 본다」고 말할 근거는 없다 — 업계 관례로 사람이 판단할 항목
6. **맞음 · 강함.** 자리 표시자만으로 알리지 않기(Atlassian과 같음), 색만으로 알리지 않기(규칙 31 — Atlassian · Primer와 같음), 여러 닫는 법(보통 다이얼로그는 Esc · 바깥 · × — Atlassian 「multiple ways to dismiss」와 같음, 확인 다이얼로그만 버튼으로 — 의도된 예외), 처리 중 버튼을 비활성으로 바꾸지 않음(Primer loading 「`aria-disabled` 금지」 · degraded 「비활성 금지」와 같은 방향), 제출 버튼 막지 않음(Primer saving과 같음). 규칙을 검사로 굳힌 너비는 Atlassian 린트에 견줄 만하다

### Gaps
- 네 시스템의 **개인정보 · 민감 정보 · 안전 패턴** 1차 문서는 찾지 못했다(Primer UI 패턴 목록에도 없음 — [primer.style](https://primer.style/product/ui-patterns/notification-messaging/)). 있다면 다른 이름(예: 「secure」 · 「sensitive」)일 수 있음
- Polaris의 국제화(옛 foundations/internationalization) · 데이터 시각화(polaris-viz) 문서는 사이트 이전으로 현재 버전을 확인 못 함
- Spectrum 2의 inclusive design · 국제화 · 데이터 시각화 문서는 새 Hub 주소를 찾지 못했다
- Primer · Polaris 린트 패키지의 1차 출처는 찾지 못했다
- 레포 차트 컴포넌트 코드(`components/chart/*`)는 열지 않았다 — 여러 계열의 색 외 구분 여부는 확인 못 함
