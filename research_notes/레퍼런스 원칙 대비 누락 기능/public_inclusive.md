# 접근성 우선 · 공공 디자인 시스템 원칙 대비 kriedombu-ui 누락 기능

조사일 2026-12-03. 레포 사실은 읽기만 해서 확인했다(커밋 `ba3ad96` 기준). 레포 근거는 파일 경로로, 레퍼런스 근거는 URL로 적는다. 표시: 있음 · 부분 · 없음 · 어긋남.

## 질문 1. 레퍼런스가 말하는 구체 원칙과 그 원칙이 요구하는 실천

### Takeaway
여러 레퍼런스가 같은 실천을 요구한다. ① 장애인과 보조 기술 사용자를 넣어 실제로 테스트한다 ② 단순함은 만드는 쪽이 떠맡는다 ③ 일관성 ④ 사용자가 통제한다(시간 · 모션 · 브라우저 설정) ⑤ 실수를 막고 데이터를 잃지 않게 한다 ⑥ HTML만으로도 돌아가게 만든다(점진적 향상) ⑦ 성능 예산은 일찍 정한다. WCAG 2.2가 새로 넣은 기준은 이 가운데 인지(COGA) 쪽 요구를 성공 기준으로 굳힌 것이다.

### Cited Findings
**GOV.UK 정부 디자인 원칙** — 지금 11개(2025-04-02 갱신 · 환경 원칙을 더함)
- 「Start with user needs」: 조사 · 데이터 · 대화로 필요를 찾고 짐작하지 않는다 — [GOV.UK Government Design Principles](https://www.gov.uk/guidance/government-design-principles)
- 「Do the hard work to make it simple」: 쓰기 쉽게 만드는 일은 쉬워 보이게 만드는 일보다 어렵다. 「원래 그렇다」를 받아들이지 않는다 — [같은 곳](https://www.gov.uk/guidance/government-design-principles)
- 「Iterate. Then iterate again」: 실제 사용자와 테스트하며 고친다 — [같은 곳](https://www.gov.uk/guidance/government-design-principles)
- 「This is for everyone」: 가장 쓰기 어려워하는 사람부터 설계한다. 「Accessible design is good design」 — [같은 곳](https://www.gov.uk/guidance/government-design-principles)
- 「Understand context」: 휴대폰 · 도서관 · 웹 경험이 적은 사람처럼 쓰는 맥락을 본다 — [같은 곳](https://www.gov.uk/guidance/government-design-principles)
- 「Be consistent, not uniform」: 공용 말과 패턴을 쓰되 엄격한 규칙이 아니라 유연한 안내로 둔다 — [같은 곳](https://www.gov.uk/guidance/government-design-principles)

**GOV.UK Service Manual — 점진적 향상**(2024-09-27 갱신)
- 「Government services should be functional using only HTML.」 HTML 레이어는 오류를 견디고, CSS는 비교적 견디고, 「The JavaScript layer is not fault-tolerant」 — [Using progressive enhancement](https://www.gov.uk/service-manual/technology/using-progressive-enhancement)
- JS는 이미 핵심 기능을 하는 HTML · CSS를 더 좋게 할 때만 쓴다. 프레임워크는 HTML · CSS로 안 되는 부분에만, 컴포넌트 단위로 나눠 실패가 그 컴포넌트에만 머물게 한다. 「Don't build single-page applications」. JS가 꼭 필요하면 전화나 대면 같은 다른 길을 준다. CSS-in-JS는 피한다 — [같은 곳](https://www.gov.uk/service-manual/technology/using-progressive-enhancement)
- JS가 실패하는 원인으로 네트워크 오류 · 광고 차단기 · CDN 장애 · 방화벽을 든다. 사용자 비율 통계는 이 페이지에 없다 — [같은 곳](https://www.gov.uk/service-manual/technology/using-progressive-enhancement)

**GOV.UK Service Manual — 성능 예산**
- 성능 예산은 로드 시간 · 요청 수 · 페이지 크기 가운데 무엇에 한도를 두는 것이다. 페이지를 바꿀 때마다 예산을 다시 확인하고, 넘으면 최적화하거나 기능을 빼거나 더하지 않는다. 늦게 정하면 효과가 줄어든다. 도구는 Lighthouse · WebPageTest · PageSpeed Insights — [How to test frontend performance](https://www.gov.uk/service-manual/technology/how-to-test-frontend-performance)(검색 요약으로 확인 · 본문은 직접 열지 못함)

**GOV.UK Service Manual — 장애인 조사 · 보조 기술 테스트**(검색 요약으로 확인 · 페이지 본문은 직접 열지 못함)
- 서비스는 화면 읽기 · 음성 인식 같은 보조 기술과 함께 동작해야 하고, 그 테스트는 접근성 테스트의 일부다 — [Testing with assistive technologies](https://www.gov.uk/service-manual/technology/testing-with-assistive-technologies)
- 조사 대상에 장애인과 보조 기술 사용자를 넣는다. 세션 운영 지침은 따로 있다 — [Running research sessions with people with disabilities](https://www.gov.uk/service-manual/user-research/running-research-sessions-with-people-with-disabilities)
- NHS 지침(GOV.UK를 따름)은 참가자 다섯에 한 명꼴로 접근 요구가 있는 사람을 넣으라고 권한다 — [NHS service manual · user research](https://service-manual.nhs.uk/accessibility/user-research)

**USWDS 디자인 원칙과 성숙도 모델**
- 원칙 다섯: Start with real user needs · Earn trust · Embrace accessibility · Promote continuity · Listen(and learn) — [USWDS Design principles](https://designsystem.digital.gov/design-principles/)
- Embrace accessibility의 실천: 「Test with a broad range of users and abilities throughout the design and development process」. 「Ensure content is written in plain language」. 키보드만으로 쓸 수 있는지, 화면 읽기 사용자가 모든 내용에 닿는지, 검사 도구 결과가 정확한지 묻는다 — [같은 곳](https://designsystem.digital.gov/design-principles/)
- Earn trust: 사용자가 되돌리거나 고칠 수 있는가 — [같은 곳](https://designsystem.digital.gov/design-principles/)
- Promote continuity: 여러 단계 과정에서 지금 위치를 알리고, 실제 휴대폰으로 자주 테스트한다 — [같은 곳](https://designsystem.digital.gov/design-principles/)
- Listen: 사용자가 버그와 문제를 알릴 길을 둔다 — [같은 곳](https://designsystem.digital.gov/design-principles/)
- 성숙도 모델은 3단계다. 1 원칙 통합 → 2 UX 안내 따르기(USWDS 코드를 안 써도 따른다) → 3 USWDS 코드와 토큰 쓰기 · 기여. 「usa- 클래스를 쓴다고 쓰기 쉽거나 접근 가능하다는 보증은 아니다 — 맥락에서 확인」. 이 모델 안에 성능 요구는 없다 — [USWDS Maturity model](https://designsystem.digital.gov/maturity-model/)

**Inclusive Design Principles**(Henny Swan · Ian Pouncey · Heydon Pickering · Léonie Watson)
- 원칙 일곱: Provide comparable experience · Consider situation · Be consistent · Give control(브라우저 · 플랫폼 설정을 존중하고 사용자가 시작하지 않은 변화를 피함) · Offer choice(한 일을 여러 방법으로) · Prioritise content(시각 · 소스 · 포커스 순서로 중요도를 매김) · Add value — [inclusivedesignprinciples.info](https://inclusivedesignprinciples.info/)

**Microsoft Inclusive Design**
- 원칙 셋: Recognize exclusion · Learn from diversity · Solve for one, extend to many — [Microsoft Inclusive Design](https://inclusive.microsoft.design/)

**W3C COGA — Making Content Usable for People with Cognitive and Learning Disabilities**(Working Group Note 2021-04-29 · 적합성 요구 아님)
- 목표 여덟: 1 무엇인지 · 어떻게 쓰는지 알게 함 2 필요한 것을 찾게 함 3 명확한 내용 4 실수를 피하고 고치게 함 5 집중하게 함 6 기억에 기대지 않게 함 7 도움과 지원 8 적응과 개인화 — [COGA Usable](https://www.w3.org/TR/coga-usable/)
- 이 감사에 걸리는 패턴: 「Ensure Controls and Content Do Not Move Unexpectedly」 · 「Let Users Go Back」 · 「Design Forms to Prevent Mistakes」 · 「Make it Easy to Undo Form Errors」 · 「Accept different input formats」 · 「Avoid Data Loss and "Timeouts"」(4.5.9) · 「Limit Interruptions」 · 「Provide a Login that Does Not Rely on Memory」 · 「Provide Human Help」 · 「Make It Easy to Find Help and Give Feedback」 · 「Use Clear Words」 · 「Keep Text Succinct」 · 「Let Users Control When the Content Moves or Changes」 · 「Support Simplification」 — [같은 곳](https://www.w3.org/TR/coga-usable/)

**WCAG 2.2**(W3C 권고 2023-10-05 · 4.1.1 Parsing 삭제)
- 새 기준 아홉: 2.4.11 Focus Not Obscured(Minimum) AA · 2.4.12(Enhanced) AAA · 2.4.13 Focus Appearance AAA · 2.5.7 Dragging Movements AA · 2.5.8 Target Size(Minimum) AA(24×24 · 예외 다섯: 간격 · 같은 기능의 다른 컨트롤 · 문장 안 · 브라우저 기본 · 꼭 필요한 표현) · 3.2.6 Consistent Help A · 3.3.7 Redundant Entry A · 3.3.8 Accessible Authentication(Minimum) AA · 3.3.9(Enhanced) AAA — [What's New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- 2.2.1 Timing Adjustable: 기한마다 끄기 · 기본의 10배 이상으로 조정 · 미리 알리고 20초 이상 주어 간단히 연장(10번 이상) 가운데 하나. 예외는 실시간 · 꼭 필요함 · 20시간 넘음. 「사용자가 시작하지 않았는데 정해진 시간 뒤에 일어나는 과정은 모두 시간 제한이다」. 5초 뒤 사라지는 토스트도 같은 정보를 다른 길(받은편지함)로 알 수 없으면 이 기준을 지켜야 한다 — [Understanding SC 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
- 세션 시간 초과: GOV.UK Design System에는 공개된 시간 초과 패턴이 없다(백로그). DWP · Home Office · MOJ · ONS가 각자 패턴을 둔다 — 끝나기 2분 전 이상에 알리는 모달, JS가 없을 때 고정 배너, 남은 시간을 보조 기술에 알림 — [DWP Manage a session timeout](https://design-system.dwp.gov.uk/patterns/manage-a-session-timeout) · [Home Office](https://design.homeoffice.gov.uk/design-system/patterns/help-users-to/manage-service-timing-out) · [MOJ timeout warning](https://design-patterns.service.justice.gov.uk/components/timeout-warning) · [ONS timeout modal](https://service-manual.ons.gov.uk/design-system/components/timeout-modal)

**DTCG 2025.10**
- Format Module 2025.10은 Final Community Group Report(2025-10-28)이고 「안정」으로 본다. 별칭은 `{group.token}`(완전한 토큰만 가리킴)과 `$ref` JSON Pointer(도구가 반드시 지원) 두 가지다. 순환 참조는 오류다. 그룹은 임의 묶음이고 도구가 그룹으로 타입이나 뜻을 짐작하지 말라고 한다(SHOULD NOT). **primitive · semantic · component 같은 층은 규격에 없다.** `$deprecated` · `$extensions`(역도메인 키) · `$extends` · `$root`가 있다. 타입은 color · dimension · fontFamily · fontWeight · duration · cubicBezier · number와 합성 타입 — [DTCG Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- 테마 · 모드는 별도 문서 Resolver Module 2025.10에 있다. sets(토큰 세트 · 뒤가 이김) · modifiers(조건에 따라 넣음 · `contexts`에 대안 값 · `default`) · `resolutionOrder`(필수 · 순서가 의미를 가짐). 입력은 `{ "theme": "dark" }`처럼 modifier마다 context 하나. 예시는 light · dark · **high-contrast** · 크기(mobile · tablet · desktop) · 접근성 모드 — [DTCG Resolver Module 2025.10](https://www.designtokens.org/tr/2025.10/resolver/)

### Inferences
- 레퍼런스 일곱이 공통으로 요구하는 것은 「실제 사람(장애인 포함)과 테스트하기」와 「사용자 통제(시간 · 모션 · 설정)」다. 자동 검사가 아무리 많아도 USWDS 성숙도 모델 말대로 「코드를 쓴다고 접근 가능함이 보증되지는 않는다」.
- 디자인 시스템이 직접 떠맡을 수 있는 몫은 컴포넌트의 기본 동작 · 문서의 패턴 · 앱에 내보내는 검사 셋이다. 3.2.6 · 3.3.7 · 시간 초과 · 성능 예산처럼 화면 여러 장에 걸친 기준은 컴포넌트만으로는 지킬 수 없다. 그래서 공공 시스템은 이것을 「패턴」(GOV.UK patterns · DWP 시간 초과)으로 문서화한다.

### Gaps
- Microsoft Inclusive 101 툴킷의 persona spectrum(영구 · 일시 · 상황) 본문은 이번에 연 페이지에 없어 인용하지 못했다.
- GOV.UK 성능 예산 페이지와 보조 기술 테스트 페이지는 검색 요약으로만 확인했다(본문을 직접 열지 못함). 수치 한도(예: KB)는 GOV.UK가 정하지 않은 것으로 보이나 확정하지 못했다.
- USWDS 「Performance guidelines」 페이지는 열지 않았다.

## 질문 2. 레포가 이 원칙들을 담고 있는가 — 주제별 판정

### Takeaway
kriedombu-ui는 **컴포넌트 수준의 접근성**(포커스 · 24px 대상 · 드래그 대안 · 강제 색상 CSS · 동작 줄이기 · 320px 넘침 · axe WCAG 2.2 AA)과 **실수 방지 · 복구**(실행 취소 → 확인 → 이름 치기 · 이탈 확인 · 멱등성 키 · 오류 요약)는 촘촘히 담았다. 반면 레퍼런스의 사람 쪽 원칙은 비어 있다. **장애인 · 보조 기술 사용자 테스트 · 쉬운 말 기준 · 시간 초과 패턴 · 일관된 도움 · 성능 예산 · 고대비 모드**가 없다. 의도한 판정 셋은 레퍼런스와 **어긋난다** — 초안 저장 안 함, 휴대폰에서도 촘촘 14px · 24px, 링크가 든 토스트 3초. 레포가 근거로 삼는 레퍼런스는 Radix · Carbon · APG · WCAG · DTCG이고, GOV.UK · USWDS · COGA · Inclusive Design Principles는 원칙 목록에 없다.

### Cited Findings
**레포가 기대는 원칙 출처**
- 원칙 2: 「값 = Radix Themes · 쓰는 규칙 = Carbon · 동작 = WAI-ARIA APG · 접근성 = WCAG 2.2 AA · 토큰 형식 = DTCG 2025.10」 — `/Users/clarko/Documents/외주/kriedombu-ui/CLAUDE.md` 「원칙」
- 규칙 35는 공개 디자인 시스템 다섯(Radix Themes 3.2.1 · Carbon · SEED · Ant Design · HeroUI 3.2.6)을 대조해 정했다 — `docs/규칙.md` 3절
- `docs/` · `research/` · `reports/`에서 「gov.uk · uswds · inclusive design · coga · cognitive」를 찾으면 `docs/명세/20-입력.md` · `docs/W2-판정.md` · `docs/권고-기록.md` · `research/데모/` 몇 곳에만 걸린다. 원칙 · 규칙 · 게이트에는 없다(grep 결과)

**주제별 판정표**(레포 경로는 모두 `/Users/clarko/Documents/외주/kriedombu-ui/` 아래)

| 주제 · 레퍼런스 | 판정 | 레포 근거 |
| --- | --- | --- |
| 인지 부하 — COGA 목표 5 · Inclusive 「Prioritise content」 | 부분 | 화면에 primary 버튼 하나(규칙 1) · 5개 이상이면 선택 필드(규칙 30) · 제목 · 오류 · 알림은 자르지 않음(규칙 26) · 같은 일은 같은 컴포넌트(2절) · 1초 안 로딩은 표시 없음(규칙 20) — `docs/규칙.md` 3절. 다만 인지 부하를 정면으로 다루는 원칙(한 화면 한 일 · 단계 나누기 · 「one thing per page」 같은 것)은 없다 |
| 움직이지 않는 화면 — COGA 「Ensure Controls and Content Do Not Move Unexpectedly」 | 있음 | 「크기가 변하지 않는다」 — `docs/명세/00-공통.md` 5절 · `check:common` ④ 올림 크기 변화 0 — `scripts/check-common.mjs` 머리말 · 성공 알림은 토스트로 띄워 폼을 밀지 않음 — `docs/규칙.md` 4.4 |
| 쉬운 말 — USWDS 「plain language」 · COGA 목표 3 | 부분 | 합니다체 · 버튼 · 라벨에 마침표 없음 · 쓰지 않는 말 표(`scripts/check-terms.mjs`의 `TERMS`) · 고객 화면에 내부 용어 금지 · 버튼 글은 짧게 — `docs/규칙.md` 4.13. 읽기 쉬움 기준(문장 길이 · 한 문장 한 지시 · 오류 문구 형식 「무엇이 틀렸고 어떻게 고치나」)은 없다. 캔버스 보기정 문장 「하이픈(-)을 포함하지 않고 입력하셔도 정상적으로 접수됩니다.」는 격식을 고른 판정이다. COGA 「Keep Text Succinct」 · 「Use a Simple Tense and Voice」와 겨루는 자리지만 어긋남으로 단정하지는 않음(추정) |
| 실수 방지 — COGA 「Design Forms to Prevent Mistakes」 · USWDS 「undo」 | 있음 | 라벨은 필드 위 · 형식은 도움말에 · 자리 표시자만으로 알리지 않음(규칙 6 · 7) · 낼 때 전체 검사(규칙 9) · 제출 버튼을 미리 막지 않음(규칙 10) · 수량 필드 Enter는 제출 안 함 — `docs/규칙.md` 3절 · 4.3 |
| 복구 — COGA 「Make it Easy to Undo」 · 「Let Users Go Back」 | 있음 | 복원할 수 있으면 `UndoList` → 못 되돌리면 `ConfirmDialog` → 크면 이름 치기(규칙 14) · 실패해도 값 그대로 · 첫 오류 포커스 · `ErrorSummary` · `useAttemptKey` — `docs/규칙.md` 4.4 |
| 데이터 잃지 않기 — COGA 4.5.9 「Avoid Data Loss and "Timeouts"」 | 어긋남(의도된 판정) | 「초안을 저장해 새로고침 뒤에도 남기지 않습니다 — 이탈 확인으로 알림」 — `docs/규칙.md` 4.4 「하지 않음」. 이탈 확인(`LeaveGuard` · 규칙 34)은 있지만 새로고침 · 탭 닫힘 · 시간 초과 뒤 복원은 없다 |
| 시간 초과 · 시간 제한 — WCAG 2.2.1 · DWP · HO · MOJ 패턴 | 없음(세션) · 부분(토스트) | 브라우저 점검 9 「세션 끝남」은 모든 행에서 「결정 97로 뺌」 — `docs/명세/05-정한-것.md` 「브라우저 점검 표」. 시간 초과 경고 컴포넌트 · 패턴이 없다. 토스트: 성공 · 주의 · 안내 3초, 위험은 닫을 때까지. 올림 · 포커스 · 창 숨김에서 멈추고 「링크가 있어도 같은 시간」 — `docs/규칙.md` 4.5. 결정이 필요한 것 · 실행 취소는 토스트에 넣지 않음(규칙 17)은 2.2.1 Understanding의 「다른 길로 알 수 있으면 시간 제한 아님」과 맞는다. 그러나 토스트 안 링크가 다른 길로 닿는지는 앱에 맡겨져 있다 |
| 일관된 도움 — WCAG 3.2.6 · COGA 「Provide Human Help」 · 「Make It Easy to Find Help」 · USWDS 「report bugs」 | 없음 | 도움 컴포넌트 · 패턴이 없다. 「고객센터 메뉴 순서」 · 「손님 메뉴 로그인 · 고객센터 · 화면」은 「항목은 앱」 — `docs/규칙.md` 6.3(모음 1-B.6 · 1-F.11 · 2.2) |
| 동작 줄이기 — Inclusive 「Give control」 · COGA 「Let Users Control When the Content Moves」 | 있음(검사는 부분) | 「모션을 모두 뺀다(남은 시간 바는 멈춰 보이고 시간은 그대로 간다)」 — `docs/명세/00-공통.md` 5절 · `useReducedMotion` — `docs/규칙.md` 4.10 · `components/styles` 9파일 12곳에 `prefers-reduced-motion`. 모션 토큰 `motion-*` 6 · `ease-*` 4 — `components/tokens/tokens.json`. 공통 검사는 `reducedMotion: "reduce"`로 열어 **페이지 오류(pageerror) 0만 본다** — `scripts/check-common.mjs` `oneMedia` |
| 강제 색상 · 고대비 — Inclusive 「Give control」 · DTCG Resolver high-contrast 예 | 부분 | `forced-colors: active` 규칙이 `components/styles` 13파일 32곳에 있다. 공통 검사 ⑦은 강제 색상에서도 **페이지 오류 0만 본다**(그림 · 대비는 안 봄) — `scripts/check-common.mjs` `oneMedia`. 「13(다크 · 고대비 「사람 눈」)」은 W2 수동 테스트로 올림 — `docs/명세/05-정한-것.md`. `prefers-contrast`는 0곳. 고대비 테마나 모드는 없다(테마는 대런 넷 + 시드 뽑기) — `docs/규칙.md` 4.11 |
| 확대 · 리플로 — WCAG 1.4.4 · 1.4.10 · 1.4.12 | 부분 | 너비 320 · 360 · 768 · 1280 × 세 밀도에서 가로 넘침 0 — `scripts/check-common.mjs` ② · 확대 200%(640 × 450)와 글자만 200%(파이어폭스 최소 글자 28px로 갈음)에서 넘침 0 — `scripts/check-browser-items.mjs` ⑫. **1.4.12 글 간격(text-spacing) 검사 · 규칙은 없다**(grep 0). 400%의 세로 기준(256 CSS px 높이)도 따로 검사하지 않는다 |
| 휴대폰 맥락 — GOV.UK 「Understand context」 · Inclusive 「Consider situation」 | 어긋남(의도된 판정) | 터치 영역 최소 24, 휴대폰에서도 밀도 그대로 · 자동으로 키우지 않음(규칙 32 · 판정 4A). 휴대폰 입력 글자 14 그대로, 「아이폰이 16 아래 입력 칸에서 화면을 확대하는 것은 남는다」(판정 8A) — `docs/decisions.md`. WCAG AA에는 맞다. 다만 이동 중 · 떨리는 손 같은 상황 쪽 레퍼런스와는 반대쪽을 골랐다 |
| 장애인 · 보조 기술 사용자와 테스트 — GOV.UK · USWDS · Microsoft 「Learn from diversity」 | 없음 | 「화면 읽기 프로그램 · VoiceOver · NVDA · 장애인 · 사용성」은 규칙 · 결정 · 액션플랜에 0건(grep). 실제 화면 읽기 테스트는 「확인 못 한 것」에 남아 있다 — `docs/명세/50-창-알림-상태.md` 「확인 못 한 것」. W2는 사장님이 컴포넌트 모양을 「좋음 / 다시」로 판정한다 — `docs/액션플랜-디자인시스템.md` D2 |
| 「Do the hard work to make it simple」 | 있음(일부는 앱에 맡김) | 「시스템이 정하고 화면이 따른다」 — `CLAUDE.md` 원칙 1 · 화면이 고르는 것은 색 · 밀도 · 배치 셋 — `docs/규칙.md` 2절. 컴포넌트가 떠맡는 것: 처리 중 두 번 누르기(`isPending` · `useAttemptKey`) · 첫 오류 포커스 · 이탈 확인 · 중복 설치 검사. 앱에 맡긴 것: 「컴포넌트는 시간을 측정하지 않음 — 앱이 측정해 고름」(규칙 20) · 하이드레이션 전 제출 막기는 「패키지에 짝 없음」(4.4) · 세션 · 도움 · 업로드 |
| 일관성 — GOV.UK 「Be consistent, not uniform」 · Inclusive 「Be consistent」 | 있음(GOV.UK보다 엄격) | 컴포넌트 모양 오버라이드 금지와 `check:overrides` · ESLint `no-restricted-imports` — `docs/규칙.md` 2절 · 5절. GOV.UK는 패턴을 「유연한 안내」로 둔다. 이 레포는 「제안해 버전을 올림」만 허용한다(의도된 차이) |
| 선택지 — Inclusive 「Offer choice」 · WCAG 2.5.7 | 있음 | 드래그 대안: SplitPane 버튼 셋 · PhotoManager — `docs/규칙.md` 4.12 · `Slider`는 정확한 값이 필요하면 `AmountInput`과 함께 — 4.3 |
| 점진적 향상 · JS 실패 — GOV.UK Service Manual | 부분 · 어긋남 | 아래 질문 4 |
| 성능 예산 — GOV.UK Service Manual | 없음 | 아래 질문 4 |

### Inferences
- 레포의 검사 체계(40단계 gate)는 WCAG의 **기계로 검사할 수 있는 부분**에 몰려 있다. 레퍼런스의 **사람 담당**(실사용자 · 보조 기술 · 인지)은 W2 「사장님 눈」 하나로 갈음된다. USWDS 성숙도 모델의 경고(코드를 쓴다고 접근 가능함이 보증되지 않음)가 그대로 들어맞는다.
- 「어긋남」 셋(초안 저장 안 함 · 휴대폰 14px · 24px · 토스트 3초)은 모두 사용자 판정이다. 고칠 대상이라기보다, 「레퍼런스와 다른 쪽을 골랐다」는 사실과 그 대가(인지 · 운동 장애 사용자의 비용)를 규칙 문서에 적어 둘 만한 자리다. 판정을 바꿀지는 사용자가 정할 일이다.
- 강제 색상 · 동작 줄이기는 CSS가 넓게 깔려 있다. 그러나 자동 검사가 「JS 오류 0」만 보므로 **CSS가 실제로 먹는지는 검사가 보지 않는다**. 위반을 넣어도(예: 강제 색상 블록을 지움) 실패하지 않을 것으로 추정한다(돌려 보지 않음).

### Gaps
- W2 수동 테스트 칸에 화면 읽기 · 고대비 결과가 실제로 적혔는지는 `docs/W2-판정.md` · `docs/점검-표.md` 본문을 끝까지 읽지 않아 확인 못 함.
- 토스트 안 링크에 키보드로 3초 안에 닿을 단축키(F6 같은 랜드마크 이동)가 있는지는 확인 못 함.
- 다단계 과정의 단계 표시 컴포넌트(USWDS 「multi-step 위치 알림」)가 있는지는 컴포넌트 목록을 끝까지 보지 않아 확인 못 함(「끝난 단계 글은 『완료』」라는 줄은 있음 — `docs/규칙.md` 4.13).

## 질문 3. 토큰 구조가 DTCG의 층 · 별칭 · 모드 안내와 맞는가

### Takeaway
**형식은 맞고 구조는 다르다.** `tokens.json`은 DTCG 2025.10의 `$type` · `$value`(dimension은 `{value, unit}` 객체)를 따른다. 그러나 **별칭이 0개**다. 색은 JSON 토큰이 아니라 TS 생성기가 만든다. 모드(밀도 · radius · 라이트 · 다크)는 Resolver Module이 아니라 형제 그룹과 따로 나뉜 CSS 파일로 표현한다. DTCG에는 원래 층(primitive → semantic → component) 규격이 없으므로 「층이 없다」는 규격 위반이 아니다. 다만 레퍼런스가 권하는 「별칭 사슬로 잇는 층」과 「Resolver로 표현한 모드」가 없어서, 바깥 도구(Style Dictionary · Tokens Studio · Figma Variables)가 이 파일만으로 테마를 다시 만들 수 없다.

### Cited Findings
- 머리말 설명: 「kriedombu-ui 크기 · 모션 토큰 — DTCG 2025.10. 색은 테마(components/theme)가 만든다」 — `components/tokens/tokens.json` `$description`
- 토큰 159개. 그룹은 `density` 99(`compact` · `regular` · `roomy`) · `radius` 30(`base` · `up` × 세 밀도) · `fixed` 11 · `motion` 10 · `space` 9. 타입은 dimension 143 · number 6 · duration 6 · cubicBezier 4. `{…}` 별칭 0 · `$extensions` 0 · `$deprecated` 0 — `components/tokens/tokens.json`(python으로 셈)
- 굵기 토큰 `weight-title` · `weight-strong` · `weight-control`은 `$type: "number"`다. DTCG에는 `fontWeight` 타입이 따로 있다 — `components/tokens/tokens.json` · [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- 원본은 `components/tokens/source.mjs`(JS 배열 · 객체)다. `scripts/build-tokens.mjs`가 여기서 `components/styles/tokens.css`(`@layer kriedombu.tokens`)와 `tokens.json`을 만들고, `--check`로 둘이 같은지 본다 — `scripts/build-tokens.mjs` 머리말 주석 · `package.json` `check:tokens-src`. 즉 JSON은 **원본이 아니라 만든 결과**다
- 색: `radix-scales.json`(Radix 12단계 스케일 = 사실상 primitive) → `generate.ts`가 시드 색에서 역할(`action` · `surface` · `hover` · `field-border` … = semantic)을 계산 → 굳힌 값 `darren-values.json`(`web-light` · `web-dark` · `admin-light` · `admin-dark` 넷) — `components/theme/generate.ts` · `components/theme/darren-values.json`. 이 사슬은 DTCG 별칭이 아니라 코드다
- 컴포넌트 층: `--kui-c-*`(버튼) · `--kui-i-*`(입력) · `--kui-card-*` · `--kui-row-*`는 밀도마다 **하드코딩 값**을 가진다(`density.compact.c-h = 32px`). 간격 단계 `space`(4 … 64)를 가리키는 별칭이 아니다 — `components/tokens/tokens.json` · `docs/규칙.md` 4.11
- DTCG는 층을 규정하지 않고, 그룹으로 뜻을 짐작하지 말라고 한다 — [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- 모드는 Resolver Module의 modifiers · contexts · `resolutionOrder`로 표현한다. 예시에 light · dark · high-contrast · 크기 · 접근성 모드가 있다 — [DTCG Resolver 2025.10](https://www.designtokens.org/tr/2025.10/resolver/). 레포에는 resolver 문서가 없고(grep · 파일 목록), 모드는 `<html data-density data-radius data-theme>` 속성과 테마 CSS 파일로 고른다 — `docs/규칙.md` 4.11

| DTCG 안내 | 레포 | 판정 |
| --- | --- | --- |
| `$type` · `$value` 형식(2025.10 dimension 객체) | 따름 | 있음 |
| 별칭 `{group.token}` · `$ref` | 0개 | 없음 |
| 층(규격 밖이지만 업계 관행) primitive → semantic → component | 개념은 있음(Radix 스케일 → 역할 → `--kui-c-*`). JSON 안에서 잇지 않음 | 부분 |
| 색 토큰을 DTCG `color` 타입으로 | `tokens.json`에 색 0. 테마는 CSS · TS | 없음 |
| 모드를 Resolver(sets · modifiers)로 | 형제 그룹(`density.*` · `radius.*`) + CSS 파일 | 없음(다른 방식) |
| 고대비 · 접근성 모드 context | 없음 | 없음 |
| `fontWeight` 타입 | `number`로 적음 | 어긋남(작음) |
| `$deprecated` · `$extensions` | 0 | 없음(필요한 곳 없음 — 추정) |

### Inferences
- 밀도 · radius를 그룹 이름으로 표현했으므로, DTCG 도구는 `density.compact.c-h`와 `density.regular.c-h`를 **서로 다른 토큰**으로 읽는다. Resolver의 `density` modifier(contexts: compact · regular · roomy)로 옮기면 「같은 토큰의 다른 값」이 된다. 그러면 Figma Variables 모드나 Tokens Studio 테마와 1:1로 맞는다.
- 「테마 값을 하나씩 손으로 고르지 않는다 — 시드에서 뽑는 규칙」(`docs/규칙.md` 4.11) 때문에 색을 생성기로 둔 것은 이유가 있다. 생성 결과(`darren-values.json`이나 뽑은 테마)를 DTCG `color` 토큰 + theme modifier로 **함께 내보내는 것**은 이 판정과 부딪히지 않는다(추정).
- 고대비 테마가 없는 것은 질문 2의 「강제 색상 · 고대비 부분」과 같은 누락 기능이 토큰 쪽에 드러난 것이다.

### Gaps
- `components/tokens/source.mjs` 전체와 `tokens.css` 221줄은 머리말만 읽었다. CSS 쪽에서 `var()`로 잇는 별칭이 있는지(예: 컴포넌트 CSS가 `--kui-space-*`를 참조)는 셈하지 않았다.
- `dist/tokens/tokens.json`이 `components/tokens/tokens.json`과 같은지는 대조하지 않았다.

## 질문 4. WCAG 2.2 새 기준이 규칙이나 테스트로 덮였는가

### Takeaway
AA 컴포넌트 기준 셋(2.4.11 · 2.5.7 · 2.5.8)은 **규칙 + 테스트로 덮였다**. 화면 여러 장에 걸친 A · AA 기준 셋(3.2.6 · 3.3.7 · 3.3.8)은 **규칙이 없다**. 3.3.8은 컴포넌트(`PasswordField` · `OTPField`) 덕분에 부분으로 덮인다. axe의 `wcag22aa` 태그는 공통 검사에 들어 있다. 다만 axe가 자동으로 검사하는 2.2 기준은 사실상 target-size뿐이라(추정), 나머지는 컴포넌트별 테스트에 기댄다.

### Cited Findings
- axe 태그 `["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]`로 네 테마 × 세 밀도 + 뽑은 15종 × 두 모드 — `scripts/check-common.mjs` 머리말 · `TAGS`

| 기준 | 판정 | 근거 |
| --- | --- | --- |
| 2.4.11 Focus Not Obscured(AA) | 있음 | 규칙: 「포커스가 고정 바에 가리지 않음」 — `docs/명세/00-공통.md` 9절 · `StickyHeader` · `StickyBar` · `BackToTop`이 `--kui-header-h` · `--kui-float-h`를 적음 — `docs/규칙.md` 4.12 · `components/layout/page-vars.ts`(포커스가 가리면 문서를 밀고 웹킷을 보정) · `components/styles/base.css` `scroll-padding-top/bottom`. 테스트: `tests/parts/error-summary.mjs` 「고정 헤더에 포커스가 가리지 않음」 · `tests/parts/sticky-bar.mjs` 「키보드 포커스가 막대에 가리면 올림」 · `tests/screens/frame-2a.mjs`(세 엔진). **모든 컴포넌트에 걸친 공통 검사는 아님** — 고정 바가 있는 컴포넌트 · 화면에서만 검사한다 |
| 2.4.13 Focus Appearance(AAA · 참고) | 있음(AA 넘음) | 바깥 2px `--focus` · 사이 2 · `:focus-visible` · 대비 3(테마 검사) — `docs/규칙.md` 4.12 · `check:common` ⑤ 「Tab마다 outline 2px」 |
| 2.5.7 Dragging Movements(AA) | 있음 | 「드래그에는 대신하는 버튼이 있습니다(SplitPane 버튼 셋 · PhotoManager)」 — `docs/규칙.md` 4.12 · `docs/명세/05-정한-것.md` 14(버튼 셋 · 키 5%) · `tests/parts/split-pane.mjs` · `photo-manager.mjs` · `slider.mjs`가 있음(대안 버튼을 검사하는 테스트는 split-pane에서 확인. 나머지 둘의 테스트는 확인 못 함) |
| 2.5.8 Target Size(AA) | 있음 | 규칙 32 「최소 24 × 24」 — `docs/규칙.md` 3절 · `check:common` ⑥ 「눌리는 자리 24」 · 문장 안 링크 예외 `data-inline-target`(WCAG 2.5.8 문장 안 예외) · 표 셀은 음수 바깥 여백으로 24 — `docs/명세/05-정한-것.md` 75 · 보기 행 전체가 터치 영역 — `docs/명세/10-버튼-선택.md`. AAA 2.5.5(44)는 고르지 않음(판정 4A) · 토스트 링크만 44 |
| 3.2.6 Consistent Help(A) | 없음 | 도움 컴포넌트 · 규칙이 없다. 고객센터 · 메뉴 순서는 앱 — `docs/규칙.md` 6.3. 셸(`web-shell.tsx` · `admin-shell.tsx`)에 도움 위치를 고정하는 규칙도 찾지 못함 |
| 3.3.7 Redundant Entry(A) | 없음(컴포넌트 지원은 부분) | 「이미 입력한 정보를 다시 묻지 않는다」 규칙이 없다(grep 「위와 같 · 같은 주소 · 이전 입력」 0). 모든 입력 컴포넌트가 `autoComplete`를 전달한다 — `docs/명세/20-입력.md`(1.3.5 쪽 지원). `AddressFields`에 「위와 같음」 같은 선택지는 확인 못 함 |
| 3.3.8 Accessible Authentication(AA) | 부분 | `PasswordField` `autoComplete` 「current-password · new-password」 필수(자동 채움) · 「비밀번호 보기」 — `docs/명세/20-입력.md` · `OTPField` 한 입력 `autocomplete="one-time-code"` · 붙여 넣기 받음 · 문자 자동 채움 테스트 — `docs/명세/20-입력.md`. 「붙여 넣기를 막지 않는다 · 퍼즐 CAPTCHA를 쓰지 않는다 · 로그인에 기억 테스트를 두지 않는다」 같은 **앱용 규칙은 없다**. `OTPField`는 「쓰는 화면 없음 — 명세만」 — `docs/규칙.md` 4.3 |
| 3.3.9 · 2.4.12(AAA · 참고) | 해당 규칙 없음 | — |
| 2.2.1 Timing Adjustable(2.0 기준 · 함께 봄) | 부분 | 질문 2의 시간 초과 행 |

### Inferences
- 덮인 셋은 「한 컴포넌트 안에서 끝나는」 기준이고, 빈 셋은 「화면 여러 장 · 과정에 걸친」 기준이다. 레포가 「앱 쪽 항목은 뺐다(결정 97)」 — `CLAUDE.md` 레포 규칙 — 고 정한 결과가 그대로 누락 기능이 됐다. 공공 시스템은 이런 기준을 컴포넌트가 아니라 **패턴 문서**로 떠맡는다(GOV.UK 「Ask users for…」 · DWP 시간 초과). 그러니 패턴 섹션(예: `docs/규칙.md`에 「도움 위치 · 다시 묻지 않기 · 로그인」)을 두는 것이 이 레포 구조에 맞는 메우는 길이다(추정).
- D10에서 「검사를 쓰는 앱으로 내보냄(공유 ESLint 설정)」을 계획했다 — `docs/액션플랜-디자인시스템.md` D10. 3.3.8의 일부(`onPaste` 막기 · `autocomplete="off"` 비밀번호 금지)는 같은 경로로 정적 검사가 될 수 있다(추정).

### Gaps
- axe-core가 이 버전에서 WCAG 2.2 기준 가운데 무엇을 자동으로 검사하는지(target-size 말고)는 axe 문서를 열지 않아 확인 못 함.
- 셸 두 개의 헤더 · 푸터에 도움 링크가 같은 순서로 있는지는 코드를 열지 않아 확인 못 함.

## 질문 5. 복원력 · 점진적 향상 · 성능 예산 원칙이 있는가

### Takeaway
**점진적 향상은 「하이드레이션 전」이라는 이름으로 부분 있음, 성능 예산은 없음.** 레포는 JS가 하이드레이션 전의 서버 HTML에 내용이 있는지 검사하고, 컴포넌트마다 「하이드레이션 전」 동작을 테스트한다. 그러나 하이드레이션 전 제출은 **막는 쪽**을 골랐다. GOV.UK의 「HTML만으로 돌아가게」와는 반대 방향이다. JS가 아예 실패하는 경우(CDN · 차단기)의 대체 길은 원칙에 없다. 번들 크기 · LCP · INP 같은 성능 예산은 규칙 · 검사 · 결정 어디에도 없다.

### Cited Findings
- 말 설명 「하이드레이션 전 · 하이드레이션 후」: 서버 HTML이 그려졌으나 자바스크립트가 아직 붙지 않은 때(하이드레이션 전) — `docs/규칙.md` 1절
- 브라우저 점검 14 「자바스크립트 끔」: 서버 HTML만으로 데모 섹션마다 글 · 그림 · 필드가 하나 이상, 샘플 화면은 main에 내용. 누르기 · 입력은 컴포넌트마다 「하이드레이션 전」 테스트 — `docs/명세/05-정한-것.md` 「브라우저 점검 표」 · `scripts/check-browser-items.mjs` ⑭
- 규칙 10: 제출 버튼은 늘 누를 수 있게 두되 「하이드레이션 전만 막음(`useReady`)」. 4.4: 「하이드레이션 전 제출은 `useReady`가 `false`인 동안 앱이 막습니다(패키지에 짝 없음)」 — `docs/규칙.md`
- 검색 필드는 「하이드레이션 전에 친 글도 받습니다」 · 몇 입력 컴포넌트는 하이드레이션 직후 값을 받음 — `docs/규칙.md` 4.10 · `docs/명세/05-정한-것.md` 5
- 패키지 CSS는 `@layer kriedombu` 안의 일반 CSS다(CSS-in-JS 아님) — `docs/명세/00-공통.md` 8절. GOV.UK가 권하는 쪽과 맞다 — [GOV.UK progressive enhancement](https://www.gov.uk/service-manual/technology/using-progressive-enhancement)
- 「Government services should be functional using only HTML」 · 「Don't build single-page applications」 · JS가 꼭 필요하면 다른 길을 줌 — [GOV.UK progressive enhancement](https://www.gov.uk/service-manual/technology/using-progressive-enhancement)
- 성능: `docs/규칙.md` · `docs/명세` · `docs/decisions.md` · `docs/액션플랜-디자인시스템.md` · `scripts` · `package.json`에서 `LCP · INP · CLS · lighthouse · size-limit · bundlesize`를 낱말로 찾으면 0건이다(grep -w). `check:pkg`는 패키지 파일에 `dist` · `bin`만 포함되는지 볼 뿐 크기 한도가 없다 — `docs/규칙.md` 4.14 · `scripts/check-pkg.mjs`. 참고: 부모 지침은 boilerplate에 「Lighthouse 98」을 적었으나 이 레포에는 그 검사가 없다 — `/Users/clarko/Documents/외주/CLAUDE.md` 레포 지도
- GOV.UK는 예산을 일찍 정하고 바꿀 때마다 확인하라고 한다 — [How to test frontend performance](https://www.gov.uk/service-manual/technology/how-to-test-frontend-performance)(검색 요약)
- GOV.UK는 페이지별 CSS로 크기를 줄인 사례를 공개했다 — [GDS blog 2023-12-15](https://gds.blog.gov.uk/2023/12/15/how-we-reduced-css-size-and-improved-performance-across-gov-uk/)(검색 결과 제목 · 본문은 읽지 않음)

| 원칙 | 판정 | 요지 |
| --- | --- | --- |
| HTML만으로 내용이 보임 | 있음 | 점검 14 |
| HTML만으로 핵심 일이 됨(폼 제출) | 어긋남 | 하이드레이션 전 제출을 막음(`useReady`). 서버 액션 · 네이티브 폼 제출로 떨어지는 길이 없음. 데모는 「Server Actions … 를 쓰지 않는다」 — `CLAUDE.md` 스택과 관례 |
| JS가 영영 실패할 때의 대체 길 | 없음 | 원칙 · 패턴 없음 |
| 컴포넌트 단위로 실패를 가둠 | 확인 못 함 | 오류 경계(error boundary) 규칙을 찾지 않음 |
| CSS는 JS 없이도 맞게 | 있음 | `@layer` CSS · `ThemeScript`로 깜빡임 0 — `docs/규칙.md` 4.10 |
| 성능 예산(크기 · 요청 · 시간) | 없음 | 규칙 · 검사 0 |
| 패키지 무게(HeroUI · react-aria 피어 · lucide-react 등 의존성) | 확인 못 함 | 의존성 목록은 `docs/명세/05-정한-것.md` 「피어」에 있으나 크기를 측정한 기록은 없음 |

### Inferences
- 하이드레이션 전 제출을 막는 판정은 「두 번 제출 · 검사 우회를 막자」는 목적에서 왔을 것이다(추정). GOV.UK 쪽 해법은 반대다. 네이티브 `<form action>`이 서버로 제출되게 두고, JS가 붙으면 가로챈다. 이 패키지는 앱 로직을 뺐으므로(결정 97) 이 길을 열려면 「앱이 `action`을 주면 컴포넌트는 막지 않는다」 같은 **앱 쪽 패턴 문서**가 필요하다.
- 디자인 시스템 패키지는 모든 앱 화면의 무게 바닥을 정한다. 그러므로 성능 예산은 앱이 아니라 패키지에 두는 것이 효과가 크다. 예: `dist` gzip 크기 한도 · 컴포넌트마다 import 비용 · CSS 크기. GOV.UK 「일찍 정하라」에 비추면 v0.2.0인 지금이 정할 때다(추정).

### Gaps
- `dist`의 실제 크기 · 데모 앱의 LCP · INP는 측정하지 않았다(읽기만 하라는 범위).
- 「하이드레이션 전」 테스트가 컴포넌트 몇 개에 있는지는 셈하지 않았다.
