# 디자인 시스템 운영 · 거버넌스 원칙과 kriedombu-ui 대조

조사일 2026-12-03. 레포 사실은 `/Users/clarko/Documents/외주/kriedombu-ui` master `ba3ad96`에서 직접 읽은 것만 적었다. 웹 자료 가운데 원문을 열지 못하고 검색 요약으로만 본 것은 줄마다 「(검색 요약)」이라고 표시했다.

## 질문 1 — 성숙한 디자인 시스템이 꼭 하는 운영 관행은 무엇인가

### 요점
문헌이 공통으로 꼽는 관행은 이렇다. 공개 API를 선언한 semver와 「깨지는 변경」 정의(시각 변경 포함), 미리 알리는 단계형 폐기(deprecation)와 이전 도구, 단계가 정해진 기여 · 거버넌스 흐름, 성숙도 표시(early access / beta / GA), 컴포넌트별 완료 기준(definition of done), 출시 주기와 공지, 지원 · 온보딩, 채택 측정, 코드를 원본으로 둔 디자인 자산 정렬, 공유 어휘, 전담 소유 팀이다. 다만 대부분은 여러 팀이 쓰는 규모를 전제로 한 것이다.

### 출처가 있는 발견

**semver · 깨지는 변경**
- SemVer 2.0.0: 「Software using Semantic Versioning MUST declare a public API.」 · 「Major version zero (0.y.z) is for initial development. Anything MAY change at any time.」 · 폐기 FAQ: 「issue a new minor release with the deprecation in place」 — [semver.org](https://semver.org/)
- Nathan Curtis 「Versioning Design Systems」: 디자인 시스템 버전 논의는 SemVer에서 시작하고 끝난다. major는 「incompatible API changes」이고, adopter에게는 일이 얼마나 큰지가 아니라 「pay attention」이라는 신호다. 버전을 라이브러리 하나로 매길지 컴포넌트마다 매길지 고른다. 0.x는 「reveal an unstable system architecture and feature set」이고 대부분 3-6개월 머문다. 1.0.0은 안정적이고 예측 가능한 변경을 공개적으로 약속하는 것이다. 지난 버전의 문서도 남겨 두라고 한다. 「Code is the source of truth」이고 문서 · 디자인 자산 · 토큰은 코드 버전에 맞춘다 — [Curtis, Substack 재게재](https://nathanacurtis.substack.com/p/versioning-design-systems-48cceb5ace4d) (원본 [eightshapes.com](https://eightshapes.com/articles/versioning-design-systems)은 HTTP 500이라 열지 못했다)
- Curtis 「Visual Breaking Change in Design Systems」(부제 「We Respect Code APIs. But What About Color, Type and Space?」): 코드 API가 그대로여도 색 · 글자 · 간격이 바뀌면 깨지는 변경이 될 수 있다 — [eightshapes.com](https://eightshapes.com/articles/visual-breaking-change-in-design-systems/) (검색 요약 · 본문은 HTTP 500으로 못 열었다)
- Atlassian 출시 단계: Early Access는 「0.x minor에서 깨지는 변경 가능 · pilot 그룹이 아니면 지원 없음」, Beta는 「1.0+ · 깨지는 변경은 major에서만 · 드물게」, General Availability는 「fully stable」 — [atlassian.design/release-phases](https://atlassian.design/release-phases)

**폐기 · codemod · 이전 안내(migration guide)**
- Atlassian: 폐기 단계는 둘이다(Intent to Deprecate (Caution) → Deprecated: 대체품을 주고 이전 안내를 알린 뒤 폐기 기간이 끝나면 제거). 「No General Availability feature will be removed from the system without a clearly announced deprecation period.」 — [atlassian.design/release-phases](https://atlassian.design/release-phases)
- Atlassian은 폐기된 토큰을 쓰면 잡는 린트 규칙 `no-deprecated-design-token-usage`를 낸다 — [@atlaskit/eslint-plugin-design-system CHANGELOG](https://cdn.jsdelivr.net/npm/@atlaskit/eslint-plugin-design-system@16.16.0/CHANGELOG.md) (검색 요약)
- Curtis가 정리한 폐기 절차: 먼저 사용처를 조사하고, 의도를 알리고, 일정을 정하고, 문서에 표시하고, 레포 명령을 돌리고, 다시 알린 뒤 지운다. 「You can't yank it without warning.」 Salesforce는 18개월, Origami는 3-6개월을 둔다 — [Curtis](https://nathanacurtis.substack.com/p/versioning-design-systems-48cceb5ace4d)
- MUI는 jscodeshift 기반 `@mui/codemod`로 폐기 API를 컴포넌트별로 옮기고, 「Deprecated APIs often become breaking changes in subsequent major versions」라고 적는다 — [MUI migrating from deprecated APIs](https://mui.com/material-ui/migration/migrating-from-deprecated-apis/) · [@mui/codemod](https://npmjs.com/package/@mui/codemod) (검색 요약). Primer도 system props를 폐기할 때 codemod를 함께 냈다 — [primer/react PR 1336](https://github.com/primer/react/pull/1336/files) (검색 요약)

**기여 모델 · 거버넌스 · RFC**
- Brad Frost 거버넌스 과정: 제품 팀이 디자인 시스템 팀에 연락한다 → 일회성(snowflake)인지 시스템 담당인지 가른다 → 빠른 시안 → 함께 검토 → feature branch → 테스트(내용 · 접근성 · 브라우저 · 반응형 · 단위 테스트 · 실제 앱 시범) → 제품 팀 승인 → 문서와 changelog → 정해진 주기의 버전 → 버전 공지 → 제품 팀이 새 버전을 받아 테스트한다 — [bradfrost.com](https://bradfrost.com/blog/post/a-design-system-governance-process/)
- Curtis 팀 모델: solitary(「overlord」), centralized, federated. 후속 글은 「Don't choose federated. Instead, add federated. Gradually.」 — 중앙 팀이 있고 참여를 넓혀 간다 — [The Fallacy of Federated Design Systems](https://nathanacurtis.substack.com/p/the-fallacy-of-federated-design-systems-23b9a9a05542) (검색 요약)
- Dan Mall 『Design That Scales』: 5장은 pilot(시스템을 실제 제품으로 먼저 테스트)으로 시작하고 유지하라는 내용이고 6장은 거버넌스 · 기여다 — [Rosenfeld](https://rosenfeldmedia.com/books/design-that-scales/) · [Pilots & Scorecards](https://danmall.com/posts/design-systems-pilots-scorecards) (검색 요약)
- Atlassian은 큰 변경(아이콘 체계 교체)을 커뮤니티에 RFC로 먼저 공개했다(RFC-81) — [Atlassian 커뮤니티](https://community.developer.atlassian.com/t/rfc-81-upcoming-changes-to-iconography/87753) (검색 요약)

**완료 기준(definition of done) · 성숙도 표시**
- Curtis의 Managing Design Systems 발표(2024)에 「defining done」 장표가 있다: 디자인 승인 → API 잠정 합의 → Figma 자산 테스트 · 검토 → 코드 테스트 · 검토 · 병합 — [speakerdeck](https://speakerdeck.com/nathanacurtis/managing-design-systems-converge) (검색 요약)
- Carbon은 모든 컴포넌트를 같은 품질로 만들려고 「definition of done」 체크리스트에 맞춘다 — [Carbon component checklist](https://carbondesignsystem.com/contributing/component-checklist) (검색 요약)
- USWDS 「experimental」은 「쓸 수 있지만 stable보다 자주 바뀐다」 · Primer 「deprecated」는 「앞으로 지울 것 · 사용하지 않을 때」 — [USWDS status](https://designsystem.digital.gov/components/status/) · [Primer status](https://primer.style/status) (검색 요약)
- Sparkbox 2022 설문에서 구독자가 꼽은 가장 큰 어려움은 「poor documentation」과 「무엇이 오래됐는지 · 고장났는지 · 곧 나올지 알 수 없음」이었다 — [Sparkbox survey](https://designsystemssurvey.seesparkbox.com) (검색 요약 · 연도 표기는 확인 못 함)

**문서 · 지원 · 채택 측정 · 주기**
- NN/g 「Design Systems 101」: 컴포넌트 항목에는 이름 · 설명 · 속성 · 상태 · 코드가 들어간다. 「design systems require continuous maintenance and oversight」 · 「A design system is only as effective as the team that manages it」 · 최소 팀은 인터랙션 디자이너 1 · 비주얼 디자이너 1 · 개발자 1이다. 사용 지침이 없으면 「may be applied inconsistently or incorrectly」 — [nngroup.com](https://www.nngroup.com/articles/design-systems-101/)
- Sparkbox: 성공한 시스템은 지원 · 교육 · 온보딩을 갖춘 비율이 76%로, 전체 30%보다 높다. 지표를 측정하는 곳은 16%뿐이다. 유지 과정이 있는 비율은 1년 미만 시스템 44%, 1년 이상 77%다 — [Sparkbox 2020](https://designsystemssurvey.seesparkbox.com/2020) · [2021](https://designsystemsurvey.seesparkbox.com/2021) (검색 요약 · 수치가 어느 해 것인지 일부 확인 못 함)
- zeroheight 2025 보고서: 전담 팀이 있는 비율이 72%에서 79%로 올랐다. 2026 보고서는 「91%가 시스템을 중간 이상 신뢰하지만 넓게 · 완전히 채택했다는 곳은 38%」로, 채택을 핵심 과제로 본다 — [zeroheight 2025 PDF](https://othr.zeroheight.com/hubfs/zeroheight%20-%20Design%20System%20Report%202025%20-%20release%20version.pdf) · [2026 webinar](https://webinars.zeroheight.com/watch/zeroheight-design-systems-report-2026-the-findings) (검색 요약 · 원문 PDF는 열지 않음)
- Brad Frost: 출시 주기를 정하고, 버전은 semver를 따르고, 정해진 통로로 공지한다 — [bradfrost.com](https://bradfrost.com/blog/post/a-design-system-governance-process/)
- Storybook 「Design Systems for Developers」의 장 차례: Architecture → Build → Review(Chromatic 시각 검토) → Test → Document → Distribute(버전이 붙은 패키지) → Workflow — [storybook.js.org](https://storybook.js.org/tutorials/design-systems-for-developers/) (검색 요약 · 장 페이지는 404)

**공유 어휘 · 디자인과 코드 일치**
- Kholmatova 『Design Systems』: 패턴은 기능 패턴(버튼 · 메뉴 = 명사 · 동사)과 지각 패턴(색 · 글자 · 모션 = 형용사)으로 나뉜다. 공유 언어가 없으면 함께 만들 수 없고, 처음에는 비공식으로 쓰던 이름을 커지면서 정식으로 다듬는다 — [Smashing](https://www.smashingmagazine.com/design-systems/) · [요약](https://andrewclark.super.site/product-book-summaries/design-systems) (검색 요약)
- NN/g: 컴포넌트마다 「specific and unique UI component name」을 둬서 디자이너와 개발자 사이 오해를 막는다 — [nngroup.com](https://www.nngroup.com/articles/design-systems-101/)

### 추론
- 위 원칙 대부분은 「여러 팀이 쓰고 중앙 팀이 운영하는 규모」를 전제로 한다. kriedombu-ui는 소유자 한 명이 판정하고 소비자는 같은 소유자의 보일러플레이트 둘이다. Curtis 분류로는 solitary/centralized 사이이므로, 지원 통로 · RFC · 채택 대시보드는 무게를 낮춰 적용해도 된다.
- 규모와 무관하게 바로 해당하는 것은 다섯이다. semver 약속의 정확성(0.x 의미 포함), 깨지는 변경 탐지, 폐기 장치, 문서와 버전의 일치, 릴리스 전 게이트다. 소비자가 실제로 태그에 고정해 쓰기 때문이다.

### 누락 기능
- Salesforce Lightning의 컴포넌트 수명 주기 페이지는 찾지 못했다(`/guidelines/component-lifecycle` 404). Curtis 글에 인용된 「18개월 폐기 기간」만 2차 인용으로 쓸 수 있다.
- Brad Frost의 2024-2026 글은 이번 검색에 잡히지 않았다. 거버넌스 글은 그보다 오래된 것이다.
- Curtis 「Doneness Matrices」 원문, Kholmatova 본문, Dan Mall 6장 본문, zeroheight PDF 본문, NN/g의 다른 디자인 시스템 글은 직접 읽지 못했다.
- Changesets가 0.x에서 major changeset을 어떻게 올리는지(0.x → 1.0.0인지)는 공식 문서를 열지 못해 확인 못 함.

## 질문 2 — 항목마다 레포에는 무엇이 있는가(있음 / 부분 / 없음 / 어긋남)

### 요점
레포는 완료 기준 · 문서 · 테스트 · 공유 어휘 · 계약(공개 API 선언)에서 업계보다 강하다. 반면 「버전이 나간 뒤의 운영」에는 누락 기능이 있다. 폐기 장치, 깨지는 변경 탐지, 0.x 의미, 성숙도 표시, 릴리스 전 게이트 강제, 문서 · 버전 일치, 지원, 채택 측정이 그렇다. 레포 안 문서끼리 어긋난 것도 셋 있다.

### 출처가 있는 발견(레포 대조)

| 항목 | 판정 | 레포 근거 | 레퍼런스 |
| --- | --- | --- | --- |
| semver 정책 · 공개 API 선언 | 부분 | `README.md` 「버전 올리기」와 `app/(kui)/guide/data.ts` `VERSION_RULES`(주 = 속성 이름 · 뜻 변경 · 컴포넌트 제거 / 부 = 새 컴포넌트 · 속성 / 수 = 결함 고침)가 있다. 공개 API는 `contract/openapi.yaml` `x-kui`(코드에서 생성 · `check:contract`로 대조)와 README 「추가 export」 표로 선언했다. **0.x의 뜻은 적지 않았다** — 지금 버전은 `package.json` `0.2.0`이다 | SemVer 0.y.z 「Anything MAY change」 · Atlassian Early Access(0.x minor에서도 깨질 수 있음) · Curtis 「0.x = 불안정」 |
| 깨지는 변경 탐지 | 부분 | `scripts/contract-kui.mjs`의 diff는 생성한 계약과 커밋한 계약을 견줄 뿐, **앞 태그와 지금 계약을 견줘 버전 종류를 가리는 검사는 없다**(changeset 버전 종류는 사람 · 세션이 고른다). `scripts/release-git.mjs`는 계약 버전 번호만 검사한다(커밋 `88b374f` — v0.1.1 · v0.2.0이 계약 버전이 이전 버전에 남은 채 나간 결함을 고침 · `docs/게이트-기록.md` 190행) | Curtis(major = 「pay attention」) · SemVer(public API) |
| 시각 깨지는 변경 정책 | 없음 | README 표는 수(patch) = 「모양 · 동작의 결함을 바로잡음」뿐이다. 기존 컴포넌트의 의도된 시각 변경(색 · 간격 · 누르는 영역)을 몇 버전에 넣는지는 규칙이 없다. 실제로 `CHANGELOG.md` 0.1.1(patch)에 「RadioGroup · Checkbox · Switch의 보기 행 전체가 누르는 영역」, 「호출하는 쪽 `data-slot`이 앞섬」 같은 동작 변경이 들어 있다. 그림 기준은 `research/기준-이미지/기준.sha256.json` + `pnpm visual:approve`로 시각 변경을 잡아내지만, 버전 종류와는 연결돼 있지 않다 | Curtis 「Visual Breaking Change」 |
| 폐기 단계 · codemod | 부분(정책만) | 두 단계 정책 글은 있다(`README.md` · `guide/data.ts` `DEPRECATE`: 마이너 버전에서 「제거 예정」 표시와 개발 중 경고 → 다음 메이저 버전에서 제거). **장치는 없다**: `components/`의 `@deprecated` JSDoc 0건, 계약에 deprecated 필드 없음, 개발 중 경고 도우미 없음, 폐기 린트 없음, codemod 없음(`codemod|migration|마이그레이션` 검색 0건) | Atlassian 2단계 + 린트 · MUI · Primer codemod · Curtis 절차 |
| 이전 안내(migration guide) | 없음(아직 깨지는 버전 없음) | CHANGELOG 항목은 「기존 값과 기본 모양은 그대로입니다」로 호환을 밝힌다(0.2.0). 깨지는 버전에 쓸 이전 안내 형식(이전 → 이후 코드 · 자동/수동 단계)은 없다 | Atlassian 「migration paths」 · Curtis |
| 기여 모델 · RFC | 부분 | `guide/data.ts` `NEW_PART` 세 줄(디자인 시스템에서 먼저 만들거나, 급하면 프로젝트에서 먼저 만들고 반드시 역반영) · 결정 104 ③ · `docs/decisions.md` 121(웹 보일러플레이트 D8 보고 5절 → D9 기능 넷)이 실제 접수 경로였다. RFC · 제안 양식, issue 템플릿, CONTRIBUTING, CODEOWNERS는 없다(`.github/`에는 `workflows/gate.yml`뿐). GitHub issue 사용 여부는 확인 못 함 | Brad Frost 과정 · Atlassian RFC · Dan Mall pilot |
| pilot(실제 제품으로 테스트) | 있음 | D6 설치 테스트 · D8에서 두 보일러플레이트가 채택하고 판정했다(`docs/decisions.md` 115-117). D9는 그 보고에서 나왔다 | Dan Mall · Brad Frost 「trial runs in real applications」 |
| 성숙도 표시(alpha/beta/stable) | 없음 | `app/(kui)/parts/registry.ts`의 `Part` 형은 `no · slug · name · title · group · layer · entry · reach · load`뿐이고 상태 필드가 없다. `docs/W2-컴포넌트판정.json`은 138개 모두 `status: "좋음"`인 **모양 승인 기록**이지 수명 단계가 아니다. 「만들지 않음」은 계약 `x-planned`에 셋(47 Tree · 111 ContextMenu · 113 ProgressCircle)이 있다. 새로 나온 컴포넌트(0.2.0의 `Rail controls`, `Drawer placement="top"`)도 stable과 구별되지 않는다 | Atlassian · USWDS · Primer · Sparkbox 「old/broken/coming soon」 |
| 컴포넌트별 완료 기준 | 있음(검사로 강제 · 한 문서로는 없음) | 순서: 명세 → 컴포넌트 → 데모 → 테스트 → 판정(`NEW_PART` · 액션플랜 D9 「레퍼런스 → 설계 → 컴포넌트 · 테스트 · 데모 · 사용법 → 판」). 강제: `check:layers`(단계 · W2 판정 파일) · `check:usage`(사용법 · README · /guide ↔ 계약, 코드 예 tsc 컴파일) · `check:part-tables`(판정 표 종류 넷) · `check:exports` · `check:slots` · 컴포넌트 테스트 `tests/parts/` 110파일 · 그림 기준. Carbon 같은 한 페이지짜리 체크리스트 문서는 없다 | Curtis 「defining done」 · Carbon checklist |
| 문서 기준 | 있음 / 부분 | 컴포넌트마다 언제 · 사용하지 않을 때 · 속성 · 코드가 있다(`app/(kui)/parts/_usage/` 13파일). `/guide` 9절(무엇 · 토큰 · 테마 · 단계 · 배치 · 사용법 · 기준 · 새 컴포넌트 · 버전) · README 1-11 · `docs/명세/` 10파일. **부분인 곳**: 문서는 데모 앱 안에만 있고 패키지 파일에는 들지 않는다(README 「패키지 파일에는 데모 앱 · 문서가 들지 않으므로」). 호스팅한 문서도, 버전마다 문서도 없다 — 레포를 받아 `pnpm dev`를 돌려야 본다 | NN/g 컴포넌트 항목 · Curtis 「지난 버전 문서」 |
| 채택 · 사용 측정 | 부분(계획) | `kriedombu-ui copies`(중복 설치 셈)만 있다. 소비자별 버전 · 컴포넌트 사용 수 · 직접 만든 컴포넌트 비율을 측정하는 것은 없고, 액션플랜 D10 ⑥(웹 보일러플레이트 기준선 · 「직접 만든 컴포넌트 비율」 등)에 계획만 있다. 실제 소비 버전은 엇갈린다: `../fullstack-boilerplate-user-web/package.json` `#v0.2.0` · `../fullstack-boilerplate-admin-web/package.json` `#v0.1.1` | Sparkbox(지표 16%) · zeroheight 2026(채택 38%) |
| 지원 통로 | 없음 | 문서에 질문 · 결함 신고 통로가 없다. 소유자 한 명 체제라 실제로는 세션 · 대화가 통로다(추정) | Brad Frost 「support process」 · Sparkbox 76% |
| 출시 주기 · 공지 | 부분 | Changesets(`.changeset/config.json`) → `CHANGELOG.md` → `pnpm release --push`(release 줄기 + `v<판>` 태그). 버전은 필요할 때 낸다: v0.1.0 2026-12-01 16:05 · v0.1.1 2026-12-02 08:45 · v0.2.0 2026-12-02 21:43. 정해진 주기는 없다. 공지는 CHANGELOG와 결정 줄뿐이다 | Brad Frost 「set a release cadence」 · 「announce each release」 |
| 릴리스 전 게이트 강제 | 부분 | `scripts/release-git.mjs`는 깨끗한 트리 · master · 태그 중복 · 계약 버전만 본다. **`pnpm gate` 통과는 요구하지 않는다.** CI `.github/workflows/gate.yml`은 정적 11단계 + build만 돈다(gate 40단계 중 rules-doc · checklist · test-waits · tokens-src · theme · copies · classes · token-values · has · screen-height · short-classes · overrides · exports · slots · pkg와 브라우저 9단계는 로컬에서만). v0.2.0 전에 정적 26 · 스크린샷 비교를 돌린 기록은 `docs/게이트-기록.md` 186-190에 있다 | Brad Frost 「test before launch」 · Storybook Test → Distribute |
| 디자인 ↔ 코드 일치 | 있음(Figma 없음 — 코드가 원본) | Figma는 없다. 모양은 소유자가 브라우저의 `/parts/<slug>`에서 하나씩 판정하고(`docs/W2-컴포넌트판정.json` · 원칙 3), 그 모습을 그림 기준(sha256 · 16조합)으로 묶는다. 토큰은 DTCG `tokens.json`에서 생성(`check:tokens-src`)한다 | Curtis 「Code is the source of truth」 |
| 이름 · 공유 어휘 | 있음 | `check:terms` · `docs/용어-개발자글.md`(결정 118-119 — 업계 용어로) · 컴포넌트 번호 + 영문 이름 + 한글 제목(`_registry`). 단 CHANGELOG가 「89 Photo」처럼 **내부 번호**를 쓰는데, 앱 개발자에게는 번호 뜻이 문서에 없다(목차 `/`에만 있다) | Kholmatova · NN/g 「unique name」 |
| 테스트 피라미드 | 부분(위가 무거움) | 정적 26 · 계약 · 타입 검사 · 브라우저 컴포넌트 테스트(세 엔진 · `tests/parts/` 110) · axe 접근성 · 시각 회귀 · 패키지 앱 판정(`pkg:app` · `check:judgement`) · 설치 테스트(D6)가 있다. **단위 테스트 실행기(vitest · jest)는 `package.json`에 없다** — 동작 테스트는 모두 브라우저에서 돈다. 전체 실행 1회 약 10,150초(CLAUDE.md 파생 기록 10) | Storybook(시각 · 상호작용 · 접근성 테스트) · Brad Frost(단위 테스트 포함) |
| 소유 | 부분 | 소유자 한 명이 판정하고 세션이 만든다(CLAUDE.md · 액션플랜 「사장님이 하실 일」). CODEOWNERS · 후임 · 대리 판정자는 없다. 권고 기록 189줄을 「이미 봄」으로 일괄 처리한 적이 있다(`docs/decisions.md` 113) — 한 사람 검토의 처리량 한계를 보여 준다 | NN/g 최소 팀 3명 · Curtis solitary 모델 |

### 문서끼리 어긋난 것(추가 문제)
- **설치 줄이 이전 버전이다**: `README.md` 23행과 `app/(kui)/guide/data.ts` 193행이 `#v0.1.0`으로 설치하라고 적는다. 지금 버전은 `0.2.0`(`package.json` · 태그 `v0.2.0`)이다. 버전마다 따라오지 않는 문서다.
- **CLAUDE.md의 「지금 v0.1.1」**(머리말 문단)도 v0.2.0 태그 뒤 고쳐지지 않았다. 실제 소비 버전(user-web `v0.2.0` · admin-web `v0.1.1`)과도 다르다.
- **CI 주석이 사실과 다르다**: `.github/workflows/gate.yml` 주석은 「이 레포 package.json에는 packageManager가 없다」고 하지만, `package.json`에는 `"packageManager": "pnpm@11.24.0"`이 있다.
- **0.1.1 patch에 API 추가가 들어갔다**: `CHANGELOG.md` 0.1.1의 「`LeaveGuard`의 `navigate`가 선택 props가 됩니다」는 레포 자체 규칙(부 = 새 속성 · 쓰던 코드는 그대로)으로 보면 minor에 해당한다. `data-slot` 우선순위 변경은 소비자가 `data-slot` 선택자에 기대고 있었다면 동작이 바뀐다. 결정 117이 「앱이 data-slot 이름을 바꿀 수 있음」으로 의도를 밝혔지만, 버전 종류 판단 근거는 남기지 않았다.
- **0.x에서 1.x 규칙을 쓰는데 그렇다고 밝히지 않았다**: README 규칙은 0.x에서도 「주 = 깨짐」처럼 읽힌다. SemVer 원문은 0.x에서 무엇이든 바뀔 수 있다고 하므로, 소비자는 `0.1.1 → 0.2.0`이 안전한지 문서만으로 알 수 없다(이번에는 호환이라고 CHANGELOG에 적혀 있다).

### 추론
- 가장 싼 보강은 다섯이다(추정). ① 앞 태그의 `contract/openapi.yaml`과 지금 계약을 견줘 속성 · 이름 삭제나 필수화를 「major 필요」로 잡고 changeset 버전 종류와 대조하는 검사. ② `Part`에 `status`(예: beta · stable · deprecated) 필드를 넣고 계약 · `/guide`에 표시. ③ `@deprecated` JSDoc + 개발 중 `console.warn` 도우미 + 계약 `deprecated` 필드. ④ README · guide 설치 줄의 버전을 `package.json`에서 생성하거나 검사로 막기. ⑤ `pnpm release`가 `docs/게이트-기록.md`에서 HEAD 커밋의 gate 0 기록을 요구하기.
- 0.x를 계속 쓸지 1.0.0을 선언할지는 정책 결정이다. 소비자 둘이 태그에 고정해 쓰고 W2 판정이 138/138 「좋음」이므로, Curtis 기준(0.x = 불안정)으로는 1.0 선언 조건에 가깝다(추론). 결정은 사용자가 할 일이다.
- Figma가 없는 것은 Curtis의 「코드가 원본」 원칙과 맞는다. 업계가 Figma로 하는 「디자인 자산 버전 표시」의 역할은 그림 기준 sha256과 W2 판정 날짜가 대신한다. 그래서 디자인 ↔ 코드 일치는 누락 기능으로 보지 않는다.
- 지원 통로 · RFC · 채택 대시보드는 소비자가 소유자 본인의 보일러플레이트 둘뿐인 지금 규모에서는 우선순위가 낮다. 다만 D10에서 에이전트가 소비자 앱을 구성하게 되면, 「에이전트가 막혔을 때 어디로 올리나」가 사실상 지원 통로 · 기여 접수 역할을 한다(추론).

### 누락 기능
- 비공개 GitHub 레포의 issue · PR · 공지 사용 여부는 확인 못 함(`gh issue list`가 빈 출력을 냈다).
- 0.2.0 이후 소비자 앱에서 실제로 쓰는 컴포넌트 수 · 비율은 측정하지 않았다(확인 못 함).
- `tests/types/`의 내용과 역할은 열어 보지 않았다(확인 못 함).
- `.changeset/config.json` `privatePackages: { tag: false }`가 `pnpm release`의 git 태그와 겹치거나 충돌하는지는 테스트하지 않았다(확인 못 함).
