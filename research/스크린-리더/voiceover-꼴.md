# VoiceOver 낭독 기록 패턴 분석 (맥 · WebKit · 한국어)

- 재료: `/Users/clarko/Documents/외주/kriedombu-ui/.sr-out/voiceover/<slug>.json` 135페이지(summary.json 뺌) · 비교 `/Users/clarko/Documents/외주/kriedombu-ui/.sr-out/nvda-text/said-nvda-1..5.txt` 135페이지
- 스크립트: 세션 임시 폴더의 `sr-vo-patterns.mjs`(세기) · `sr-vo-report.mjs`(이 글) — 레포에 넣지 않음(다시 만들 수 있음) · 레포 파일은 고치지 않음
- 걸음(빈 말 포함) 합 16757 · 빈 말 뺀 말 16435
- 번호 `페이지:n`은 said[] 의 1부터 센 위치. 원문은 JSON 문자열 그대로(줄바꿈은 `\n`) · 긴 말은 110자에서 자름(…)

## 0. 기록 버전 · 불완전

| 버전 | 페이지 수 | 알아보는 법 |
| --- | --- | --- |
| 이전 버전 | 117 | `title` · `repeated` 없음 — 마지막 말이 `끝 main` 뒤 빈 말 |
| 새 버전 | 14 | `repeated` 필드 있음(끝 표시 kuisrend · 10회 되풀이 그침) |
| 중간 버전 | 4 | `title`은 있고 `repeated` 없음 |

- **불완전(end=false) 2페이지**: combo-box(새 버전 · 29걸음) · otp-field(새 버전 · 48걸음) — 둘 다 새 버전 10회 되풀이로 그침(10절)
- 맡긴 글의 13페이지(alert, data-table, detail-page, footer, grid, otp-field, rail, summary-panel, value-compare, segmented-control, time-field, editable-table, tabs)은 지금 파일이 모두 **새 버전**이다. 이 가운데 불완전은 otp-field 하나뿐이고 나머지 12페이지는 end=true. 13페이지 밖의 combo-box도 새 버전 불완전이다
- **password-field는 end=true지만 사실상 앞이 빠졌다**(이전 버전): 1 `main` 뒤 2–207(206걸음)이 브라우저 밖(맥 메뉴 막대 · 다른 앱)을 돌았고 208에서 `기본 region`으로 돌아왔다 — h1을 읽지 않았다(6 · 10절)

## 1. 빈 말("")

- 총 **322** · 124페이지
- 페이지 분포: password-field 100 · button 15 · chart-area-donut 14 · combo-box 11 · otp-field 10 · chart-bars 7 · back-button 6 · photo-manager 6 · address-fields 4 · button-group 4 · theme-toggle 4 · aspect-ratio 3 · gallery 3 · progress 3 · status-badge 3 · switch 3 · alert 2 · checkbox 2 · choice-card 2 · code-kbd 2 · confirm-dialog 2 · copy-button 2 · empty-state 2 · filter 2 · list-panel 2 · 그 밖 99페이지

| 위치 | 개수 | 뜻 |
| --- | --- | --- |
| ① 페이지 맨 끝(이전 버전 `끝 main` 바로 뒤) | 117 | 이전 버전 117페이지 모두 마지막 말이 빈 말 — 새 · 중간 버전에는 없음. 이전 버전이 끝 표시를 빈 말로 받은 위치로 보임(추정) |
| ② 되풀이 · 브라우저 밖에 낀 것(password-field · combo-box · otp-field) | 120 | 10절의 되풀이 고리 안 — 「가 → 빈 → 가 → 빈」 |
| ③ 페이지 안 그 밖 | 85 | 아래 |

**③ 페이지 안 빈 말의 앞 말 역할**(빈 말을 건너뛴 바로 앞 말): 글(역할 없음) 47 · button 17 · image 14 · link 2 · 메뉴 팝업 버튼 2 · search 1 · 끝 region 1 · 토글 버튼 1

**③ 뒤 말 역할**: 글(역할 없음) 34 · button 19 · 끝 region 10 · group 6 · 머리말(heading) 4 · 메뉴 팝업 버튼 3 · link 2 · 목록 상자 팝업 버튼 2 · 끝 …(그 밖) 2 · checkbox 1 · radio button 1 · 토글 버튼 1

**③ 앞뒤가 같은 말인가**: 앞뒤 다른 말 사이 59 · 앞뒤 같은 말 사이(가 · 빈 · 가) 26

**패턴 판단 — 빈 말 = 바로 앞과 똑같은 말을 낸 다음 요소(추정이나 근거 둘)**

- button 「variant 여섯」: 원본 `app/(kui)/parts/_demos/button.tsx` 26–32줄은 「주문 저장」 버튼 6개. NVDA는 `버튼, 주문 저장`을 6번 읽었고 VO는 `주문 저장 button` · `` · `주문 저장 button` · `` · `주문 저장 button` · `` = 6걸음
- button-group 「부모 480 · 481 · 360」: NVDA 19 `버튼, 저장` · 20 `버튼, 저장` ↔ VO 27 `저장 button` · 28 `` (같은 말 두 번째가 빈 말)
- 그래서 「단추 뒤마다 끼는」 패턴이 아니라 「같은 말이 이어질 때 둘째부터 빈 말」 패턴이다. VoiceOver가 같은 말을 다시 내지 않거나 Guidepup `lastSpokenPhrase`가 바뀌지 않은 말을 빈 말로 돌려주는 것으로 보임(추정 — 어느 쪽인지 확인 못 함)
- 차트(chart-area-donut 14 · chart-bars 7)는 NVDA에 같은 말 연속이 0인데 VO는 `… image` 뒤 · 숫자 뒤에 빈 말이 낀다 — 그림(image) 안쪽 요소나 같은 이름 겹침으로 보임(추정)

예(③):
- address-fields:108 — 107 `0 output이(가) 비어 있음` → **108 ``** → 109 `우편번호`
- button:10 — 9 `주문 저장 button` → **10 ``** → 11 `주문 취소 button`
- chart-area-donut:60 — 59 `25` → **60 ``** → 61 `%`
- choice-card:267 — 266 `온누리농산물영농조합법인경기남부지점온라인구매담당자전용이중골택배박스대형묶음상품이름이아주길게이어지는경우를테스트하는글자` → **267 ``** → 268 `Pneumonoultramicroscopicsilicovolcanoconiosisabcdefghijklmno Pneumonou…`
- progress:42 — 41 `내보내는 중입니다.` → **42 ``** → 43 `중단 button`

예(①):
- address-fields:219 — 217 `끝 하이드레이션 전에 친 글 region` → 218 `끝 main` → **219 ``**
- file-button:113 — 111 `끝 긴 이름 · 빈 목록 region` → 112 `끝 main` → **113 ``**
- product-card:253 — 251 `끝 그림 비율 — 그리드 하나가 정함(CardGrid photoRatio · 기본 1:1 · 결정 161 G10) region` → 252 `끝 main` → **253 ``**

참고 — NVDA 같은 말 연속이 3번 이상인 페이지의 VO 빈 말(③) 수(맞는 페이지도 · 어긋나는 페이지도 있음 — split-pane · time-field는 NVDA만 같은 말을 이어 냄): address-fields VO 3 / NVDA 15 · back-button VO 5 / NVDA 5 · button-group VO 3 / NVDA 3 · button VO 15 / NVDA 13 · photo-manager VO 5 / NVDA 10 · progress VO 2 / NVDA 3 · split-pane VO 0 / NVDA 8 · theme-toggle VO 3 / NVDA 5 · time-field VO 0 / NVDA 7

## 2. 같은 말 연속(빈 말 건너뛰고 같은 말이 바로 이어짐)

- 총 **21** 덩이(덩이 = 같은 말이 이어진 한 줄기) · 11페이지 · 바로 붙은 것(빈 말 없이) 0 · 빈 말을 사이에 둔 것 21
- 페이지 분포: photo-manager 5 · button 4 · password-field 3 · theme-toggle 2 · alert 1 · aspect-ratio 1 · choice-card 1 · combo-box 1 · otp-field 1 · status-badge 1 · toast 1
- **VoiceOver는 같은 말을 빈 말 없이 두 번 이어 낸 적이 0번이다** — 모두 「가 · 빈 · 가」. 1절대로라면 빈 말 위치도 같은 이름의 다른 요소이므로, 덩이 하나의 요소 수 = 빈 말까지 센 걸음 수(추정)

| 가림 | 덩이 | 말 · 길이(빈 말 뺀 수) |
| --- | --- | --- |
| 같은 이름 다른 요소(추정) | 15 | alert:595 `온누리농산물영농조합법인경기남부지점온라인구매담당자전용이중골택배박스대형묶음상…`×2<br>aspect-ratio:20 `온누리농산물영농조합법인경기남부지점온라인구매담당자전용이중골택배박스대형묶음상…`×3<br>button:5 `주문 저장 button`×3<br>button:46 `주문 저장 비활성화됨 button`×3<br>button:70 `결제하기 button`×2<br>choice-card:269 `Pneumonoultramicroscopicsilicovolcanocon…`×2<br>photo-manager:45 `0 output이(가) 비어 있음`×2<br>photo-manager:77 `0 output이(가) 비어 있음`×2<br>photo-manager:96 `0 output이(가) 비어 있음`×2<br>photo-manager:150 `0 output이(가) 비어 있음`×2<br>photo-manager:227 `0 output이(가) 비어 있음`×2<br>status-badge:5 `배송 완료`×3<br>theme-toggle:5 `다크 모드로 변경 button`×2<br>theme-toggle:11 `화면 모드: 시스템 설정 메뉴 팝업 버튼`×2<br>toast:35 `구역에서 띄우기 button`×2 |
| 브라우저 밖(시스템 스크롤 영역) | 3 | password-field:4 `비어 있음 스크롤 영역`×2<br>password-field:10 `비어 있음 스크롤 영역`×97<br>password-field:205 `비어 있음 스크롤 영역`×2 |
| 되풀이로 그침(새 버전 10회) | 2 | combo-box:9 `12호 창고 (6개 중 6번째)`×11<br>otp-field:28 `123`×11 |
| 브라우저 밖(VS Code 창) | 1 | button:30 `W1 컴포넌트 코드 시작 지시문 — kriedombu-ui 웹 콘텐츠`×8 |

앞뒤로 가린 근거:
- 같은 이름 다른 요소: button:5(버튼 6개 — 원본 확인) · status-badge:5(`다섯 tone` — 원본 `status-badge.tsx` 24–31줄 TONES마다 「배송 완료」 5개) · photo-manager(섹션마다 `0 output이(가) 비어 있음`이 두 output) · 긴 글 테스트 칸(alert · aspect-ratio · choice-card)의 같은 긴 글 둘
- 같은 요소를 두 번 읽은 패턴(앞 요소가 끝나지 않고 다시 읽힘)은 이 덩이들에서 찾지 못함. 대신 아래 2-b 패턴(대화형 요소를 읽은 뒤 그 안의 글을 따로 다시 읽음)이 많다

### 2-b. 대화형 요소 · 그룹을 읽은 뒤 그 안의 글을 따로 다시 읽음

- 총 **897** 걸음 · 33페이지 · 앞 요소 역할: radio button 345 · checkbox 205 · text field 154 · radio group 66 · group 54 · button 33 · 팝업 버튼 20 · image 18 · slider 2
- 페이지 분포: choice-card 227 · checkbox 156 · segmented-control 137 · radio-group 97 · address-fields 41 · amount-input 26 · bank-field 24 · input-group 24 · field 23 · character-count 21 · photo-manager 18 · file-button 11 · date-field 10 · gallery 10 · file-field 8 · error-summary 7 · list-query 7 · save-form 7 · select 7 · date-range 5 · 그 밖 13페이지
- NVDA는 같은 위치를 한 줄로 읽는다 — choice-card NVDA 4 `라디오 버튼, 체크 안 함, , 월말 청구이번 달 한도에서 차감합니다.` ↔ VO 7 `월말 청구 이번 달 한도에서 차감합니다. radio button, 1/2` → 8 `월말 청구` → 9 `이번 달 한도에서 차감합니다.` (VO가 label 안 글 조각을 따로 걸음으로 받음 — 추정)

예:
- address-fields:9 — 7 `우편번호` → 8 `우편번호 우편번호 눌러서 우편번호 검색 클릭 가능 필수 사항 text field` → **9 `눌러서 우편번호 검색`**
- checkbox:135 — 133 `단가 변경 단가표가 바뀌면 보냅니다. 선택 해제됨 checkbox` → 134 `단가 변경` → **135 `단가표가 바뀌면 보냅니다.`**
- choice-card:185 — 183 `외상` → 184 `한 달 뒤에 결제합니다.` → **185 `10만 원부터 쓸 수 있습니다`**
- field:82 — 80 `수량` → 81 `1,000 내용 선택됨 수량 원문에서 근거를 찾지 못했습니다 text field` → **82 `원문에서 근거를 찾지 못했습니다`**
- radio-group:185 — 183 `처음 값 button` → 184 `증빙(폼 동작) radio group` → **185 `증빙(폼 동작)`**

## 3. 「output」 · 「비어 있음」을 담은 말

- 총 **417** · 73페이지

| 종류 | 개수 | 페이지 수 | 페이지 분포 |
| --- | --- | --- | --- |
| 「… output이(가) 비어 있음」 | 248 | 73 | address-fields 42 · photo-manager 15 · choice-card 14 · form-dialog 12 · slider 12 · checkbox 10 · line-card 9 · confirm-dialog 7 · radio-group 7 · switch 7 · alert 6 · filter 6 · 그 밖 61페이지 |
| 「비어 있음 스크롤 영역」 | 103 | 1 | password-field 103 |
| 「비어 있음」(필드 · 그 밖) | 66 | 7 | date-field 24 · time-field 24 · date-range 12 · form-frame 3 · amount-input 1 · file-button 1 · password-field 1 |

- 「output이(가) 비어 있음」 248개의 앞 값(다른 말 53가지): 테스트가 읽는 상태 출력 필드(`<output>` — 값이 JSON · `null|0` · 숫자)을 VO가 「값 + output이(가) 비어 있음」으로 읽음. 값이 있는데 「비어 있음」이라 읽는 것은 output 요소에 이름(label)이 없어서로 보임(추정). NVDA는 같은 위치를 `그룹 끝, null 0`처럼 값만 읽음(choice-card NVDA 6)

예:
- address-fields:17 — 16 `동 · 층 · 호` → **17 `{\"zip\":\"\",\"address\":\"\",\"detail\":\"\"} output이(가) 비어 있음`**
- button:56 — 55 `변경 사항 저장 button` → **56 `0 output이(가) 비어 있음`**
- filter:109 — 108 `필터 축소됨 button` → **109 `24 output이(가) 비어 있음`**
- quantity-field:149 — 148 `『저장하는 상품』 수량 늘리기 button` → **149 `5 output이(가) 비어 있음`**
- password-field:3 — 2 `응용 프로그램 Philips Hue Sync 버튼` → **3 `응용 프로그램 비어 있음 스크롤 영역`** → 4 `비어 있음 스크롤 영역` (password-field 브라우저 밖 — 10절)
- amount-input:30 — **30 `세 자리까지 비어 있음 text field`** (빈 필드 값 — 정상 안내로 보임)
- date-field:218 — **218 `비어 있음 년, 날짜 stepper`** (빈 필드 값 — 정상 안내로 보임)
- time-field:9 — **9 `비어 있음 분, 방문 시각 stepper`** (빈 필드 값 — 정상 안내로 보임)

## 4. 숫자만인 말

- 총 **878** · 44페이지 · 판정: 숫자 · 쉼표 · 점 · 빗금 · 콜론 · % · 줄표 · 빈칸만
- 페이지 분포: grid 335 · back-to-top 90 · segmented-control 73 · data-table 58 · summary-panel 57 · detail-page 40 · chart-area-donut 22 · gallery 20 · scroll-shadow 20 · lists 17 · character-count 15 · otp-field 14 · chart-bars 12 · filter-chips 12 · timeline 12 · radar-chart 11 · prev-next 9 · stat-tiles 7 · time-field 5 · choice-card 4 · list 4 · mark 4 · quantity-field 4 · filter 3 · list-query 3 · 그 밖 19페이지

| 종류 | 개수 | 페이지 분포 | 예 |
| --- | --- | --- | --- |
| 짧은 글과 쪼개짐(「카드」 「1」 · 「70」 「%」) | 637 | grid 335 · back-to-top 90 · summary-panel 51 · detail-page 40 · chart-area-donut 21 · scroll-shadow 20 · lists 13 · filter-chips 12 · 그 밖 15페이지 | back-to-top:11 `상품` → **`1`** → `link 보기 1`<br>grid:53 `카드` → **`8`** → `카드`<br>grid:487 `카드` → **`4`** → `카드` |
| 그 밖 | 107 | character-count 14 · otp-field 13 · gallery 10 · timeline 10 · prev-next 9 · summary-panel 6 · time-field 5 · choice-card 4 · 그 밖 20페이지 | amount-input:84 `오류 글입니다. 비활성화됨` → **`0`** → `0 내용 선택됨 0 원 text field`<br>gallery:188 `/` → **`20`** → `표시할 이미지 선택 group`<br>prev-next:58 `이전 button` → **`999 / 1,200`** → `다음 button` |
| 앞 대화형 요소의 보이는 글을 다시(2-b와 같은 패턴) | 72 | segmented-control 70 · attempt-key 1 · save-form 1 | attempt-key:16 `500 radio button, 4/4` → **`500`** → `끝 서버의 답 radio group`<br>segmented-control:184 `내 점수 3 점수를 선택해 주십시오. radio but…` → **`3`** → `내 점수 4 점수를 선택해 주십시오. radio but…`<br>segmented-control:239 `내 점수 7 radio button, 7/10` → **`7`** → `내 점수 8 radio button, 8/10` |
| 날짜만(표 셀 이름 · 열 번호 없이) | 62 | data-table 58 · list 4 | data-table:17 `상품 Pneumonoultramicroscopicsil…` → **`2026.11.21`** → `상태 배송 완료 5/7열`<br>data-table:301 `크라프트 쇼핑백 무지(중)` → **`2026.11.23`** → `link OR-1122-04`<br>data-table:511 `이중골 택배 박스 A-12 외 3건` → **`2026.11.24`** → `현재 항목 link OR-1124-02` |

- 쪼개짐 비교: grid NVDA `카드 3` · `카드 4` 처럼 「카드 3」을 한 줄로 읽는데 VO는 `카드` → `3` 두 걸음. back-to-top도 NVDA `상품 1` ↔ VO `상품` → `1`. JSX에서 `카드 {n}`처럼 글과 값이 다른 글 마디(text node)로 나뉜 위치를 WebKit VO가 따로 제거하는 것으로 보임(추정)
- 날짜만: data-table의 주문일이 열 헤더 · `n/7열` 없이 따로 읽힘 — NVDA는 같은 날짜를 상품 셀 줄 끝에 붙여 읽음(`상품, 4열, … 2026.11.21`). 셀 안 둘째 줄로 보임(추정)

## 5. 영어로 나온 역할 이름

- 영어 역할 낱말이 든 말 **7654** · 135페이지(모든 페이지) — 빈 말 뺀 말의 47%
- 판정: 말 끝(뒤에 `, n/m` · `n/m열`이 붙어도)의 역할 낱말, 말 앞의 `link`, `main` · `끝 main`, `table n개의 열`, `description list`, `text entry area`. 글 안의 같은 낱말(`→ main.` 같은 설명 · `Fail row` 같은 데모 값)은 계산에서 뺌

| 영어 역할 | 개수 | 예 |
| --- | --- | --- |
| region | 1917 | address-fields:3 `배송지 region`<br>list-page:62 `끝 불러오는 중(loading) — 템플릿이 뼈대 묶음을 그림 region` |
| button | 1445 | address-fields:10 `우편번호 검색 button`<br>gallery:129 `이전 이미지 button` |
| link | 1336 | anchor-nav:8 `link 회사 총 4개 중 1개`<br>list-panel:55 `link 한빛식품만 보기` |
| group | 600 | alert:135 `담기 결과 group`<br>gallery:189 `표시할 이미지 선택 group` |
| radio button | 301 | attempt-key:9 `성공 선택됨 radio button, 1/4`<br>segmented-control:41 `3개월 radio button, 3/3` |
| text field | 283 | address-fields:8 `우편번호 우편번호 눌러서 우편번호 검색 클릭 가능 필수 사항 text field`<br>editable-table:110 `수량 120,000,000,000 내용 선택됨 긴 글 수량 text field 2/3열` |
| main | 268 | address-fields:1 `main`<br>list-page:90 `끝 main` |
| description list | 228 | banner:121 `description list 2개의 항목`<br>detail-page:347 `description list 3개의 항목` |
| stepper | 224 | aria-router:26 `2026 년, 납품일 선택 일자: 2026년 11월 25일 stepper`<br>date-range:100 `11 – 11월 월, 종료일 비활성화됨 stepper` |
| radio group | 196 | attempt-key:8 `서버의 답 radio group`<br>radio-group:218 `비활성 묶음 비활성화됨 radio group` |
| article | 150 | document-page:12 `문서 article`<br>grid:714 `끝 스테인리스 이중 보온 텀블러 500ml 두 개 묶음 article` |
| navigation | 126 | anchor-nav:6 `설정 바로가기 navigation`<br>pagination:209 `끝 너비 639 navigation` |
| checkbox | 123 | checkbox:5 `로그인 유지 선택 해제됨 checkbox`<br>checkbox:264 `주문 상태 승인 · 출고 · 배송이 바뀔 때마다 보냅니다. 선택 해제됨 checkbox` |
| image | 107 | aspect-ratio:5 `박스 image`<br>photo-manager:17 `이중골 택배 박스 A-12 이미지 2 image` |
| table | 54 | data-table:5 `입금 목록 table 7개의 열, 9개의 행`<br>filter-chips:77 `적용된 필터 table 1개의 열, 1개의 행` |
| search | 49 | filter-chips:6 `상품 검색 search`<br>search-field:52 `끝 비활성 종류 검색 search` |
| tab | 41 | tabs:6 `상품 정보 선택됨 tab, 1/3`<br>tabs:72 `문의 12 tab, 3/3` |
| text entry area | 27 | character-count:6 `메모 100자까지 적을 수 있습니다. 0 / 100 text entry area`<br>text-area:28 `칸 plain text entry area 1번째 줄입니다.\n2번째 줄입니다.\n3번째 줄입니다.\n4번째…` |
| form | 25 | address-fields:6 `배송지 form`<br>form-frame:41 `끝 너비 481 form` |
| complementary | 22 | banner:113 `회원 현황 complementary`<br>side-nav:29 `끝 complementary` |
| search text field | 22 | filter:9 `주문 검색 주문번호 search text field`<br>search-field:65 `상품 검색 search text field` |
| tab group | 22 | tabs:5 `상품 정보 tab group`<br>tabs:65 `끝 막힌 탭 tab group` |
| tab panel | 21 | tabs:10 `상품 정보 tab panel`<br>tabs:66 `상품 정보 tab panel` |
| secure text field | 18 | editable-section:48 `새 비밀번호 secure text field`<br>password-field:244 `8개의 문자 내용 선택됨 비밀번호 warning 곧 만료됩니다. secure text field` |
| file upload button | 14 | error-summary:34 `no file selected file upload button`<br>file-field:38 `비활성 선택한 파일 없음 쓸 수 없습니다. 비활성화됨 file upload button` |
| level indicator | 14 | meter:5 `7 / 30명 정원 level indicator`<br>meter:16 `100% 이번 달 한도 level indicator` |
| slider | 11 | slider:8 `40점 만족도 0점에서 100점 사이입니다. slider`<br>slider:34 `100 범위 밖 · 단위 밖 slider` |
| note | 10 | banner:5 `데모 사이트 note`<br>banner:20 `끝 안내 640 note` |

- **같은 기록에서 한국어로 나온 역할**(1742): 머리말 단계 1253 · 스크롤 영역 103 · 목록 상자 팝업 버튼 78 · 메뉴 팝업 버튼 77 · 번호 필드 62 · 목록의 끝 56 · 표의 끝 54 · 토글 버튼 47 · 팝업 버튼 10 · 대화상자 2
- 상태 낱말도 한국어(`선택됨` · `선택 해제됨` · `비활성화됨` · `축소됨` · `확장됨` · `필수 사항` · `클릭 가능` · `유효하지 않은 데이터` · `n개의 항목` · `n개의 열, n개의 행`). 즉 VoiceOver 자체 말(머리말 단계 · 팝업 버튼 · 토글 버튼 · 번호 필드 · 목록의 끝)은 한국어이고, 웹 요소의 역할 설명(AXRoleDescription)만 영어다 — Playwright WebKit 빌드가 한국어 역할 설명을 갖지 않아서로 보임(추정 · 우리 코드 문제로 보이지 않음)
- 브라우저가 낸 영어 글 둘: `no file selected file upload button` 1번(error-summary:34) · `No value` 1번(num:29) — 파일 필드의 기본 글 · 값 없는 요소(추정)

## 6. 첫 h1 앞에 읽힌 말

- 134페이지: `main` — address-fields · admin-frame · alert · amount-input · anchor-nav · aria-router …
- 1페이지: 283걸음 — `main` → `응용 프로그램 Philips Hue Sync 버튼` → `응용 프로그램 비어 있음 스크롤 영역` → `비어 있음 스크롤 영역` → `` … — password-field
- 정상 페이지는 모두 `main` 한 걸음 뒤 h1(`머리말 단계 1 …`). NVDA는 첫 줄이 `주요 내용 랜드마크, 제목, 수준 1, …`로 한 줄
- password-field는 h1을 끝내 읽지 않았다(283걸음 중 208에서 `기본 region`으로 들어옴) — 맥 메뉴 막대 앱(`응용 프로그램 Philips Hue Sync 버튼`) · 알림(`시스템 에 다음의 새로운 항목이 있음 대화상자`) · `Visual Studio Code`를 지나감

## 7. 「클릭 가능」 · 「clickable」

- 총 **73** · 12페이지 · 「clickable」(영어) 0
- 페이지 분포: address-fields 30 · slider 9 · field 7 · amount-input 4 · editable-table 4 · input-group 4 · text-area 4 · password-field 3 · quantity-field 3 · character-count 2 · data-table 2 · bank-field 1
- 붙은 요소 역할: text field 52 · 글(역할 없음) 10 · text entry area 4 · secure text field 3 · 번호 필드 3 · 끝 …(그 밖) 1
- 패턴: 거의 모두 읽기 전용 · 눌러서 여는 입력 칸(`readonly` · 우편번호 검색 필드 · `pending`)과 slider 이름 줄. 입력 칸에 클릭 처리기(onClick)가 걸려 있어 VO가 「클릭 가능」을 붙이는 것으로 보임(추정). NVDA도 다른 위치(data-table 헤더 셀 · choice-card 21 외상 라디오)에 `클릭 가능`을 붙인다 — 같은 위치끼리의 대조는 하지 않음

예:
- address-fields:8 `우편번호 우편번호 눌러서 우편번호 검색 클릭 가능 필수 사항 text field`
- address-fields:115 `302호 1번째 줄 상세 주소 동 · 층 · 호 클릭 가능 text field`
- address-fields:209 `주소 주소 눌러서 우편번호 검색 클릭 가능 필수 사항 text field`
- field:44 `A-1024 1번째 줄 칸 readonly 변경할 수 없습니다. 클릭 가능 text field`
- quantity-field:126 `5 1번째 줄 『상품 s-pending』 수량(묶음) 클릭 가능 번호 필드`

## 8. 페이지 마지막 말(끝 표시 바로 앞)

| 마지막 말(said의 끝) | 페이지 수 | 페이지 |
| --- | --- | --- |
| (빈 말) | 117 | address-fields(끝) · admin-frame(끝) · amount-input(끝) · anchor-nav(끝) · aria-router(끝) · aspect-ratio(끝) · attempt-key(끝) · avatar(끝) · back-button(끝) · back-forward-refresh(끝) · bank-field(끝) · banner(끝) … |
| 끝 main | 16 | alert(끝) · back-to-top(끝) · button(끝) · checkbox(끝) · choice-card(끝) · data-table(끝) · detail-page(끝) · editable-table(끝) · footer(끝) · grid(끝) · rail(끝) · segmented-control(끝) … |
| 그 밖 | 2 | combo-box(불완전) · otp-field(불완전) |

| 빈 말 뺀 마지막 말 | 페이지 수 | 페이지 |
| --- | --- | --- |
| 끝 main | 133 | address-fields · admin-frame · alert · amount-input · anchor-nav · aria-router · aspect-ratio · attempt-key · avatar · back-button · back-forward-refresh · back-to-top … |
| 그 밖 | 2 | combo-box · otp-field |

- 끝까지 간 133페이지는 모두 빈 말을 빼면 `끝 main`으로 끝난다 — main 뒤 내용(푸터 · 셸 밖 요소)은 캔버스 보기 컴포넌트 페이지에 없음
- 이전 버전 117페이지는 `끝 main` 뒤에 빈 말 하나가 더 있음(1절 ①). 새 · 중간 버전 16페이지는 `끝 main`이 마지막
- 불완전 2페이지(combo-box · otp-field)은 되풀이하던 말로 끝남

예:
- address-fields(끝): `끝 하이드레이션 전에 친 글 region` → `끝 main` → ``
- alert(끝): `` → `끝 긴 글 region` → `끝 main`
- combo-box(불완전): `12호 창고 (6개 중 6번째)` → `` → `12호 창고 (6개 중 6번째)`
- editable-table(끝): `표의 끝` → `끝 부모 360 — 표 안에서 스크롤 region` → `끝 main`
- footer(끝): `목록의 끝` → `끝 하단 메뉴 navigation` → `끝 main`

## 9. 이름 없는 요소 후보(역할 · 상태 낱말만 있는 말)

- 대화형(버튼 · 링크 · 체크상자 · 라디오 · 입력 칸 · 팝업 버튼 · 토글 버튼 · 번호 필드 · slider · stepper · tab): **0**
- 판정: 말에서 상태 낱말(`선택됨` · `비활성화됨` · `축소됨` · `필수 사항` · `클릭 가능` · `n/m` …)과 역할 낱말을 지우면 아무것도 남지 않는 말
- 비대화형(표 · 그룹 · form · complementary …): **14** · scroll-shadow 6 · container 1 · empty-state 1 · mark 1 · num 1 · prose 1 · side-nav 1 · status-badge 1 · text-link 1
  - container:9 `form`
  - empty-state:42 `table 2개의 열, 2개의 행`
  - mark:24 `table 3개의 열, 6개의 행`
  - num:6 `table 2개의 열, 7개의 행`
  - prose:27 `table 17개의 열, 2개의 행`
  - scroll-shadow:6 `table 7개의 열, 3개의 행`
  - scroll-shadow:35 `table 7개의 열, 3개의 행`
  - scroll-shadow:63 `table 7개의 열, 3개의 행`
  - scroll-shadow:91 `table 7개의 열, 3개의 행`
  - scroll-shadow:118 `table 7개의 열, 3개의 행`
  - scroll-shadow:145 `table 7개의 열, 3개의 행`
  - side-nav:3 `complementary`
  - status-badge:32 `table 3개의 열, 7개의 행`
  - text-link:18 `table 2개의 열, 3개의 행`
- 이름이 숫자 · 한 글자뿐인 버튼(약한 이름 — 계산 밖 참고): `2 button` · `3 button` · `4 button`(list-query:107–109 — 페이지 번호) · `일 button` · `주 button`(divider:11–12). 이름은 있으나 컨텍스트 없이는 뜻이 약함(추정)
- 이름 없음처럼 보이나 아닌 것: slider:26 `끝 group`은 이름이 「끝」인 group의 시작(30 `끝 끝 group`이 그 끝) · slider:21 `0 group`은 이름이 「0」인 group — 데모 라벨 「끝」 · 「0」이 VO의 영역 끝 말 「끝 …」과 헷갈리게 읽힘

## 10. 되풀이(새 버전 repeated · 이전 버전은 같은 말 10번 넘게 연속 — 빈 말 건너뜀)

- 총 **3페이지**

| 페이지 | 버전 | end | repeated 필드 | 같은 말 최다 연속 | 첫 위치 · 앞 말 |
| --- | --- | --- | --- | --- | --- |
| combo-box | 새 버전 | false | `12호 창고 (6개 중 6번째)` | `12호 창고 (6개 중 6번째)` ×11 | 9 · `` → `가온물류 남동센터 000-81-55120 (6개 중 4번째)` → `도담문구 000-45-90018 (6개 중 5번째)` |
| otp-field | 새 버전 | false | `123` | `123` ×11 | 28 · `2` → `3` → `123 텍스트 끝부분에 삽입합니다. 채움 text field` |
| password-field | 이전 버전 | true | (없음 — 이전 버전) | `비어 있음 스크롤 영역` ×97 | 4 · `main` → `응용 프로그램 Philips Hue Sync 버튼` → `응용 프로그램 비어 있음 스크롤 영역` |

- combo-box: 「하이드레이션 전에 친 글」 필드의 열린 목록 마지막 항목 `12호 창고 (6개 중 6번째)`에서 VO 커서가 더 나아가지 못함 — 열린 목록(listbox) 끝에서 VO ↓가 목록 밖으로 나가지 못하는 패턴으로 보임(추정). NVDA는 끝까지 감(같은 페이지 NVDA end=true)
- otp-field: 「채움」 필드에서 `1` · `2` · `3` 뒤 `123 텍스트 끝부분에 삽입합니다. 채움 text field` → `123` 되풀이 — 필드 안 숨은 글(값 표시)에서 멈춤(추정)
- password-field: 브라우저 밖 `비어 있음 스크롤 영역`(맥 메뉴 막대 · 알림 쪽) ×97(빈 말을 끼고) — 이전 버전이라 그치지 않고 206걸음(2–207) 돌다 208에서 돌아옴. 비밀번호 필드 문제가 아니라 VO 커서가 웹 밖에 있었던 것(근거: 2 `응용 프로그램 Philips Hue Sync 버튼` · 204 `Visual Studio Code`)
- 그 밖 페이지의 같은 말 최다 연속은 모두 10 이하(aspect-ratio 3 · button 8 · status-badge 3)

## 덧. 브라우저 밖 말(VO 커서가 웹 내용 밖으로 나감)

- 총 **14** · button 9 · password-field 5
  - `W1 컴포넌트 코드 시작 지시문 — kriedombu-ui 웹 콘텐츠` ×8 (button:30 · button:32 · button:34)
  - `Code W1 컴포넌트 코드 시작 지시문 — kriedombu-ui 윈도우 W1 컴포넌트 코드 시작 지시문 — kriedombu-ui 웹 콘텐츠` ×1 (button:29)
  - `응용 프로그램 Philips Hue Sync 버튼` ×1 (password-field:2)
  - `응용 프로그램 비어 있음 스크롤 영역` ×1 (password-field:3)
  - `상호작용 대화상자 콘텐츠가 비어 있음` ×1 (password-field:7)
  - `시스템 에 다음의 새로운 항목이 있음 대화상자` ×1 (password-field:9)
  - `Visual Studio Code` ×1 (password-field:204)
- button: 「비활성」 섹션(28 `머리말 단계 2 비활성`) 뒤 29–45가 VS Code 창(`… 웹 콘텐츠`)과 빈 말을 오감 → 46부터 비활성 버튼 6개로 돌아옴. 비활성 버튼(포커스 못 받음)에서 VO 커서가 다른 앱 창으로 튄 것으로 보임(추정) · 이 17걸음이 button VO 걸음 수를 늘림
- password-field: 6 · 10절

## NVDA(Chromium)와 걸음 수 견줌

- 135페이지 모두 짝이 있음. 걸음 합 VO 16757(빈 말 뺀 16435) · NVDA 11395 · VO가 많은 페이지 129 · 적은 페이지 5 · 같은 페이지 1 · VO/NVDA 가운데 값 1.58배
- VO가 대체로 많은 이유(구조): VO는 영역 시작 `X region` · 제목 `머리말 단계 2 X` · 영역 끝 `끝 X region`을 세 걸음으로 읽고, NVDA는 `영역 끝, 앞 구역, 영역, 제목, 수준 2, X` 한 줄로 묶는다. 「구조 줄」 = main · 머리말 · `끝 …` · region/group 등 그룹 시작 · description list · `…의 끝`

### VO만 많이 다른 페이지 상위 15(|VO − NVDA| 순)

| # | 페이지 | 버전 · end | VO 걸음 | VO 빈 말 뺀 | NVDA 걸음 | 차 | 배 | VO 구조 줄 | 2-b 다시 읽음 | 숫자만 | 빈 말 | 큰 이유(추정) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | grid | 새 버전 · 끝 | 834 | 834 | 393 | +441 | 2.12 | 124 | 0 | 335 | 0 | 「카드」 「n」 쪼개짐(숫자만 335) — 카드 하나가 두 걸음 |
| 2 | choice-card | 중간 버전 · 끝 | 473 | 471 | 192 | +281 | 2.46 | 103 | 227 | 4 | 2 | 라디오 · 체크상자 뒤 label · 설명 글을 따로 다시 읽음(2-b) |
| 3 | detail-page | 새 버전 · 끝 | 664 | 664 | 413 | +251 | 1.61 | 289 | 0 | 40 | 0 | 구조 줄(289) · `품목` · `n` 쪼개짐(detail-page:496–512) |
| 4 | password-field | 이전 버전 · 끝 | 283 | 183 | 64 | +219 | 4.42 | 20 | 0 | 0 | 100 | 브라우저 밖 206걸음(2–207 · 10절) — 페이지 안은 77걸음 |
| 5 | checkbox | 중간 버전 · 끝 | 347 | 345 | 144 | +203 | 2.41 | 76 | 156 | 2 | 2 | 체크상자 뒤 label · 설명 글 다시 읽음(2-b) |
| 6 | segmented-control | 새 버전 · 끝 | 343 | 342 | 164 | +179 | 2.09 | 73 | 137 | 73 | 1 | 라디오 뒤 보이는 글 다시 읽음(2-b) · 숫자만 73 |
| 7 | summary-panel | 새 버전 · 끝 | 384 | 384 | 225 | +159 | 1.71 | 153 | 0 | 57 | 0 | 품목마다 region 시작 · 제목 · 끝 세 걸음(구조 줄) |
| 8 | product-card | 이전 버전 · 끝 | 253 | 252 | 115 | +138 | 2.20 | 113 | 0 | 0 | 1 | 카드마다 article 시작 · 끝 두 걸음 + 값 · 배지 글을 줄마다 따로(NVDA는 `31,000원묶음 …`처럼 한 줄에 붙임) |
| 9 | radio-group | 이전 버전 · 끝 | 240 | 239 | 104 | +136 | 2.31 | 71 | 97 | 2 | 1 | 라디오 뒤 label · 설명 다시 읽음(2-b) |
| 10 | data-table | 새 버전 · 끝 | 987 | 987 | 860 | +127 | 1.15 | 79 | 0 | 58 | 0 | 날짜 셀 따로 · 구조 줄 |
| 11 | time-field | 새 버전 · 끝 | 270 | 270 | 161 | +109 | 1.68 | 118 | 0 | 5 | 0 | 세그먼트마다 group 시작 · 끝 + 오전/오후 radio group 시작 · 끝 + 보이는 값 `00:00`을 따로(구조 줄 118) |
| 12 | rail | 새 버전 · 끝 | 536 | 536 | 429 | +107 | 1.25 | 142 | 0 | 2 | 0 | 구조 줄(142) — 2-b · 숫자 쪼개짐은 거의 없음 |
| 13 | gallery | 이전 버전 · 끝 | 232 | 229 | 128 | +104 | 1.81 | 61 | 10 | 20 | 3 | 쪽수 `1` · `/` · `2`를 셋으로 쪼갬(gallery:58–60) · 구조 줄 |
| 14 | text-area | 이전 버전 · 끝 | 75 | 74 | 174 | -99 | 0.43 | 21 | 0 | 1 | 1 | VO가 적음 — NVDA가 여러 줄 필드를 줄마다 읽음(추정) |
| 15 | back-to-top | 중간 버전 · 끝 | 281 | 281 | 186 | +95 | 1.51 | 9 | 0 | 90 | 0 | 「상품」 「n」 쪼개짐(90) |

### VO가 NVDA보다 적은 페이지

- text-area: VO 75 · NVDA 174 (-99)
- combo-box: VO 29 · NVDA 90 (-61)
- otp-field: VO 48 · NVDA 88 (-40)
- site-frame: VO 13 · NVDA 53 (-40)
- admin-frame: VO 13 · NVDA 32 (-19)
- plain-frame: VO 13 · NVDA 13 (0)

- site-frame · admin-frame: VO는 데모 iframe을 `SiteFrame 데모 — 넓은 꼴 프레임` 한 걸음으로 지나가고 안으로 들어가지 않음. NVDA는 iframe 안(배너 · 주 메뉴 · 링크 …)까지 읽음(site-frame NVDA 4–14). plain-frame도 VO 13걸음(같은 패턴으로 보임 · 추정)
- text-area: NVDA가 여러 줄 필드 값을 줄마다 한 걸음씩 읽음(NVDA 25–36 `1번째 줄입니다.` … `12번째 줄입니다.`) · VO는 필드 하나를 한 걸음(값을 `\n`로 이어 한 말)
- combo-box · otp-field: VO 불완전(10절)

### 배(VO/NVDA)로 본 상위 10(걸음 20 넘는 페이지)

- password-field: 283 / 64 = 4.42배
- choice-card: 473 / 192 = 2.46배
- checkbox: 347 / 144 = 2.41배
- list: 96 / 40 = 2.40배
- breadcrumb: 79 / 33 = 2.39배
- radar-chart: 74 / 31 = 2.39배
- radio-group: 240 / 104 = 2.31배
- product-card: 253 / 115 = 2.20배
- grid: 834 / 393 = 2.12배
- status-tabs: 76 / 36 = 2.11배

### 페이지마다 걸음 수(전체)

| 페이지 | 버전 | end | VO | VO 빈 말 뺀 | NVDA | 차 |
| --- | --- | --- | --- | --- | --- | --- |
| address-fields | 이전 버전 | 끝 | 219 | 215 | 205 | +14 |
| admin-frame | 이전 버전 | 끝 | 13 | 12 | 32 | -19 |
| alert | 새 버전 | 끝 | 608 | 606 | 573 | +35 |
| amount-input | 이전 버전 | 끝 | 109 | 108 | 93 | +16 |
| anchor-nav | 이전 버전 | 끝 | 62 | 61 | 32 | +30 |
| aria-router | 이전 버전 | 끝 | 32 | 31 | 20 | +12 |
| aspect-ratio | 이전 버전 | 끝 | 30 | 27 | 17 | +13 |
| attempt-key | 이전 버전 | 끝 | 34 | 33 | 20 | +14 |
| avatar | 이전 버전 | 끝 | 25 | 24 | 10 | +15 |
| back-button | 이전 버전 | 끝 | 41 | 35 | 32 | +9 |
| back-forward-refresh | 이전 버전 | 끝 | 21 | 20 | 15 | +6 |
| back-to-top | 중간 버전 | 끝 | 281 | 281 | 186 | +95 |
| bank-field | 이전 버전 | 끝 | 82 | 81 | 57 | +25 |
| banner | 이전 버전 | 끝 | 132 | 131 | 89 | +43 |
| bottom-sheet | 이전 버전 | 끝 | 22 | 21 | 12 | +10 |
| breadcrumb | 이전 버전 | 끝 | 79 | 78 | 33 | +46 |
| busy-mark | 이전 버전 | 끝 | 12 | 11 | 6 | +6 |
| button | 중간 버전 | 끝 | 85 | 70 | 51 | +34 |
| button-group | 이전 버전 | 끝 | 71 | 67 | 57 | +14 |
| button-link | 이전 버전 | 끝 | 27 | 26 | 17 | +10 |
| character-count | 이전 버전 | 끝 | 76 | 75 | 65 | +11 |
| chart-area-donut | 이전 버전 | 끝 | 131 | 117 | 84 | +47 |
| chart-bars | 이전 버전 | 끝 | 86 | 79 | 54 | +32 |
| checkbox | 중간 버전 | 끝 | 347 | 345 | 144 | +203 |
| choice-card | 중간 버전 | 끝 | 473 | 471 | 192 | +281 |
| code-block | 이전 버전 | 끝 | 31 | 30 | 27 | +4 |
| code-kbd | 이전 버전 | 끝 | 26 | 24 | 14 | +12 |
| combo-box | 새 버전 | 불완전 | 29 | 18 | 90 | -61 |
| command-result | 이전 버전 | 끝 | 39 | 38 | 31 | +8 |
| confirm-dialog | 이전 버전 | 끝 | 86 | 84 | 57 | +29 |
| container | 이전 버전 | 끝 | 89 | 88 | 51 | +38 |
| copy-button | 이전 버전 | 끝 | 28 | 26 | 18 | +10 |
| count-badge | 이전 버전 | 끝 | 35 | 34 | 23 | +12 |
| data-table | 새 버전 | 끝 | 987 | 987 | 860 | +127 |
| date-field | 이전 버전 | 끝 | 224 | 223 | 154 | +70 |
| date-range | 이전 버전 | 끝 | 195 | 194 | 113 | +82 |
| detail-list | 이전 버전 | 끝 | 211 | 210 | 145 | +66 |
| detail-page | 새 버전 | 끝 | 664 | 664 | 413 | +251 |
| disclosure | 이전 버전 | 끝 | 88 | 87 | 51 | +37 |
| divider | 이전 버전 | 끝 | 26 | 25 | 18 | +8 |
| document-page | 이전 버전 | 끝 | 41 | 40 | 23 | +18 |
| drawer | 이전 버전 | 끝 | 51 | 50 | 31 | +20 |
| editable-section | 이전 버전 | 끝 | 79 | 78 | 46 | +33 |
| editable-table | 새 버전 | 끝 | 171 | 171 | 155 | +16 |
| empty-state | 이전 버전 | 끝 | 67 | 65 | 43 | +24 |
| error-state | 이전 버전 | 끝 | 79 | 78 | 60 | +19 |
| error-summary | 이전 버전 | 끝 | 267 | 266 | 239 | +28 |
| field | 이전 버전 | 끝 | 224 | 223 | 187 | +37 |
| file-button | 이전 버전 | 끝 | 113 | 112 | 86 | +27 |
| file-field | 이전 버전 | 끝 | 67 | 66 | 55 | +12 |
| file-value | 이전 버전 | 끝 | 45 | 44 | 27 | +18 |
| filter | 이전 버전 | 끝 | 119 | 117 | 59 | +60 |
| filter-chips | 이전 버전 | 끝 | 150 | 149 | 85 | +65 |
| focus-page | 이전 버전 | 끝 | 37 | 36 | 28 | +9 |
| focus-ring | 이전 버전 | 끝 | 62 | 61 | 49 | +13 |
| footer | 새 버전 | 끝 | 25 | 25 | 16 | +9 |
| form-dialog | 이전 버전 | 끝 | 48 | 47 | 32 | +16 |
| form-frame | 이전 버전 | 끝 | 58 | 57 | 38 | +20 |
| form-page | 이전 버전 | 끝 | 78 | 77 | 49 | +29 |
| gallery | 이전 버전 | 끝 | 232 | 229 | 128 | +104 |
| grid | 새 버전 | 끝 | 834 | 834 | 393 | +441 |
| icon-button | 이전 버전 | 끝 | 38 | 37 | 24 | +14 |
| input-group | 이전 버전 | 끝 | 106 | 105 | 92 | +14 |
| leave-guard | 이전 버전 | 끝 | 61 | 60 | 45 | +16 |
| line-card | 이전 버전 | 끝 | 212 | 211 | 171 | +41 |
| link-card | 이전 버전 | 끝 | 80 | 79 | 59 | +21 |
| list | 이전 버전 | 끝 | 96 | 95 | 40 | +56 |
| list-detail-page | 이전 버전 | 끝 | 41 | 40 | 21 | +20 |
| list-page | 이전 버전 | 끝 | 91 | 90 | 44 | +47 |
| list-panel | 이전 버전 | 끝 | 71 | 69 | 56 | +15 |
| list-query | 이전 버전 | 끝 | 116 | 115 | 59 | +57 |
| lists | 이전 버전 | 끝 | 68 | 67 | 33 | +35 |
| mark | 이전 버전 | 끝 | 59 | 58 | 31 | +28 |
| menu | 이전 버전 | 끝 | 42 | 40 | 26 | +16 |
| meter | 이전 버전 | 끝 | 37 | 36 | 23 | +14 |
| multi-select | 이전 버전 | 끝 | 69 | 67 | 51 | +18 |
| num | 이전 버전 | 끝 | 36 | 35 | 21 | +15 |
| otp-field | 새 버전 | 불완전 | 48 | 38 | 88 | -40 |
| overview-page | 이전 버전 | 끝 | 132 | 131 | 83 | +49 |
| page-head | 이전 버전 | 끝 | 64 | 63 | 50 | +14 |
| page-vars | 이전 버전 | 끝 | 58 | 57 | 52 | +6 |
| pagination | 이전 버전 | 끝 | 222 | 221 | 135 | +87 |
| panel | 이전 버전 | 끝 | 99 | 98 | 53 | +46 |
| password-field | 이전 버전 | 끝 | 283 | 183 | 64 | +219 |
| photo | 이전 버전 | 끝 | 69 | 68 | 46 | +23 |
| photo-manager | 이전 버전 | 끝 | 232 | 226 | 189 | +43 |
| plain-frame | 이전 버전 | 끝 | 13 | 12 | 13 | 0 |
| prev-next | 이전 버전 | 끝 | 63 | 62 | 33 | +30 |
| price | 이전 버전 | 끝 | 38 | 37 | 13 | +25 |
| print-button | 이전 버전 | 끝 | 99 | 98 | 80 | +19 |
| product-card | 이전 버전 | 끝 | 253 | 252 | 115 | +138 |
| progress | 이전 버전 | 끝 | 55 | 52 | 45 | +10 |
| prose | 이전 버전 | 끝 | 68 | 67 | 56 | +12 |
| quantity-field | 이전 버전 | 끝 | 173 | 172 | 145 | +28 |
| quote | 이전 버전 | 끝 | 30 | 29 | 19 | +11 |
| radar-chart | 이전 버전 | 끝 | 74 | 72 | 31 | +43 |
| radio-group | 이전 버전 | 끝 | 240 | 239 | 104 | +136 |
| rail | 새 버전 | 끝 | 536 | 536 | 429 | +107 |
| reduced-motion | 이전 버전 | 끝 | 17 | 16 | 11 | +6 |
| refocus | 이전 버전 | 끝 | 33 | 32 | 23 | +10 |
| sales | 이전 버전 | 끝 | 173 | 171 | 86 | +87 |
| save-form | 이전 버전 | 끝 | 47 | 46 | 26 | +21 |
| save-toggle | 이전 버전 | 끝 | 34 | 32 | 23 | +11 |
| scroll-shadow | 이전 버전 | 끝 | 216 | 215 | 158 | +58 |
| search-field | 이전 버전 | 끝 | 140 | 139 | 80 | +60 |
| segmented-control | 새 버전 | 끝 | 343 | 342 | 164 | +179 |
| select | 이전 버전 | 끝 | 102 | 100 | 77 | +25 |
| side-nav | 이전 버전 | 끝 | 141 | 140 | 98 | +43 |
| site-frame | 이전 버전 | 끝 | 13 | 12 | 53 | -40 |
| skeleton | 이전 버전 | 끝 | 44 | 43 | 27 | +17 |
| slider | 이전 버전 | 끝 | 76 | 75 | 44 | +32 |
| split-pane | 이전 버전 | 끝 | 51 | 50 | 49 | +2 |
| stat-tiles | 이전 버전 | 끝 | 121 | 120 | 59 | +62 |
| stats-toolbar | 이전 버전 | 끝 | 19 | 18 | 9 | +10 |
| status-badge | 이전 버전 | 끝 | 71 | 68 | 37 | +34 |
| status-tabs | 이전 버전 | 끝 | 76 | 75 | 36 | +40 |
| stepper | 이전 버전 | 끝 | 99 | 98 | 48 | +51 |
| sticky-bar | 이전 버전 | 끝 | 137 | 135 | 118 | +19 |
| summary-panel | 새 버전 | 끝 | 384 | 384 | 225 | +159 |
| switch | 이전 버전 | 끝 | 80 | 77 | 45 | +35 |
| tabs | 새 버전 | 끝 | 120 | 120 | 65 | +55 |
| text-area | 이전 버전 | 끝 | 75 | 74 | 174 | -99 |
| text-link | 이전 버전 | 끝 | 63 | 62 | 39 | +24 |
| theme-mode | 이전 버전 | 끝 | 29 | 28 | 19 | +10 |
| theme-toggle | 이전 버전 | 끝 | 31 | 27 | 19 | +12 |
| time-field | 새 버전 | 끝 | 270 | 270 | 161 | +109 |
| timeline | 이전 버전 | 끝 | 267 | 266 | 240 | +27 |
| toast | 이전 버전 | 끝 | 46 | 44 | 32 | +14 |
| toggle-button | 이전 버전 | 끝 | 32 | 31 | 20 | +12 |
| tooltip | 이전 버전 | 끝 | 68 | 67 | 48 | +20 |
| top-nav | 이전 버전 | 끝 | 49 | 48 | 35 | +14 |
| totals-list | 이전 버전 | 끝 | 61 | 60 | 38 | +23 |
| truncate | 이전 버전 | 끝 | 34 | 32 | 20 | +14 |
| undo-list | 이전 버전 | 끝 | 70 | 69 | 44 | +26 |
| value-compare | 새 버전 | 끝 | 350 | 350 | 316 | +34 |
