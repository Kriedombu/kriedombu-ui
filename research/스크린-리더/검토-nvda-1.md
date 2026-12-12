# NVDA 읽은 말 검토 1/5 — `.sr-out/nvda-text/said-nvda-1.txt`(페이지 34 · button … address-fields)

- 레포: /Users/clarko/Documents/외주/kriedombu-ui (읽기만 함 · 고친 파일 없음)
- 재료: NVDA 2026.3.2 한국어 · Chromium · 브라우즈 모드 · ↓로 끝까지 읽은 말 2,979줄. 34페이지를 처음부터 끝까지 읽었습니다.
- 근거 표기: APG = https://www.w3.org/WAI/ARIA/apg/patterns/ · WCAG 2.2 AA 1.3.1 · 4.1.2 · 2.4.6 · 3.3.2 · 4.1.3(그 밖의 항목은 따로 밝힘).
- 「파일:줄」은 원본을 열어 확인한 것입니다. 열지 않은 것은 「추정」이라고 적었습니다.
- 한계: 브라우즈 모드 ↓ 읽기에서는 aria-describedby(설명 · 오류 글 묶음)를 말하지 않습니다. 그래서 도움말 · 오류 글이 입력에 묶였는지(3.3.2 · 1.3.1)는 이 재료로 판정할 수 없습니다. Field 묶음은 `components/input/field-shell.tsx:150-157`에서 단위 · 도움말 · 오류 · 글자 수를 aria-describedby에 넣는 것을 확인했습니다. 「원」 같은 단위 글이 따로 읽히는 것은 결함으로 치지 않았습니다.

## 공통 원인(원인 패턴) — 먼저 봅니다

**A. 보이는 글과 시각적으로 숨긴 텍스트 · 도움말 사이의 공백이 낭독 글에서 사라짐**(이름에 낱말이 붙음)
아래 후보 여럿이 같은 패턴입니다. 고칠 때는 레포 전체에서 이 패턴을 한 번에 훑어야 합니다.
- A1. 공백이 아예 없음: `components/button/Button.tsx:144` `<span className="kui-sr-only">{busy}</span>`가 보이는 글 바로 뒤에 붙어 「수정처리 중」 · 「보내기처리 중」 · 「저장저장 중」이 됩니다.
- A2. 공백을 `kui-sr-only` 안 맨 앞에 둠: `kui-sr-only`는 `position:absolute · white-space:nowrap`(`components/styles/base.css:45-53`)이라 맨 앞 공백이 접혀 사라집니다.
  - `components/choice/select-base.tsx:154` `" {said}"`: 「바이어필수」 · 「읽기 전용읽기 전용」
  - `components/table/Pagination.tsx:182 · 188` `" 페이지"`: 「다음페이지」
  - `components/choice/SortMenu.tsx:48` `" — 정렬 변경"`: 「최신순— 정렬 변경」
  - 같은 패턴이 있는 다른 위치(이 파일 34페이지에는 나오지 않아 낭독은 확인 못 함 · 추정): `components/nav/Stepper.tsx:59` · `components/overlay/sheet.tsx:67` · `components/nav/TextLink.tsx:89` · `components/button/ButtonLink.tsx:62-65`
  - 참고: ButtonLink는 「(」로 시작해 낭독에서는 공백이 있는 것처럼 들렸습니다.
- A3. grid · flex 항목끼리 공백 없이 붙음: 도움말이 라벨 안에 grid 항목으로 들어가 있습니다.
  - `components/choice/Checkbox.tsx:186-191` · `components/choice/RadioGroup.tsx:110-115`: `.kui-choice-text`가 `display:grid`(`components/styles/choice.css:92-93`)입니다.
  - `components/choice/FilterPick.tsx:62-68`: `.kui-filter-pick-in`이 `inline-flex`(`choice.css:893-894`)이고, 사이 막대는 aria-hidden입니다.
  - `components/choice/ChoiceCard.tsx:206-210`에는 `{" "}`가 있습니다. 그래도 `.kui-choice-card-text`가 `display:grid`(`choice.css:255-256`)라 공백 글 마디가 버려져 「월말 청구이번 달…」로 붙었습니다. 공백 글 마디만으로는 막지 못한다는 뜻입니다.
- 함께 볼 것(추정): 도움말이 라벨 안에 있어 접근 가능한 이름이 길어집니다. APG Checkbox · Radio는 보충 설명을 aria-describedby로 두기를 권합니다.

**B. 버튼 역할에 상태를 실을 수 없어 빠지는 상태**
- `components/choice/select-base.tsx:65-70`: 필수 · 읽기 전용은 이름에 넣었지만 **입력 오류는 넣지 않았습니다**. 그래서 오류인 셀렉트가 오류로 들리지 않습니다.
- APG Select-Only Combobox는 role=combobox라 aria-invalid · aria-required · aria-readonly를 쓸 수 있습니다. 지금은 react-aria Select가 쓰는 button + aria-haspopup=listbox입니다.

## 다른 에이전트 담당 — 페이지별 개수만

- 「클릭 가능」 줄: 34페이지 모두에 있습니다. 대부분은 끝 줄 하나입니다. 여러 개인 곳은 checkbox 3 · choice-card 21 · form-frame 3 · date-field 23 · date-range 23 · search-field 7 · field 2 · back-to-top 2입니다.
- 숫자만 읽는 줄(「0」 · 「24」 · 「0 0」 등): button 2 · button-link 1 · icon-button 2 · button-group 1 · toggle-button 1 · save-toggle 2 · copy-button 3 · print-button 1 · back-button 5 · checkbox 6 · radio-group 1 · choice-card 2 · select 2 · combo-box 2 · multi-select 1 · switch 3 · segmented-control 1 · filter 5 · filter-chips 1 · field 2 · form-frame 1 · text-area 1 · amount-input 1 · quantity-field 2 · date-range 1 · search-field 1 · file-button 1 · address-fields 30
- 데모 값 출력(「false 0」 · 「null」 · 「hanbit 0」 · 「month 0」 · 「parcel 0」 · 「w 0」 · 「light」 · 「wait」 · 「Na N 0」 · 「zip : …」 · 「from : , to :」 · 「2026-11-25」 등): theme-toggle 1 · checkbox 4 · radio-group 6 · choice-card 12 · select 1 · combo-box 4 · switch 4 · segmented-control 3 · filter 1 · text-area 1 · amount-input 2 · quantity-field 1 · date-field 2 · date-range 1 · address-fields 15
- 같은 말 연속: button 13 · button-group 3 · save-toggle 1 · copy-button 1 · back-button 5 · theme-toggle 5 · choice-card 1 · select 1 · switch 2 · filter 1 · date-field 2 · address-fields 15
- 개수는 스크립트로 셌습니다. 줄 앞의 「그룹 끝,」 등을 떼고 세었고, 경계 사례 때문에 ±1이 있을 수 있습니다.

## 스크린 리더 동작(결함 아님 · 대본용)

- 영역 이름이 그 제목과 같아 「X, 영역, 제목, 수준 2, X」로 두 번 읽습니다(모든 페이지). 「영역 끝」 · 「섹션 끝」 · 「그룹 끝」 · 「목록 끝」 · 「입력란 끝」(여러 줄 입력)도 여기에 듭니다.
- 「-」는 「대시」, 「/」는 「슬래시」, 「(」 「)」는 「여는 괄호 · 닫는 괄호」, 「@」는 「골뱅이」, 「+」는 「플러스」, 「=」는 「이퀄」로 읽습니다. 「『』 「」 ·」는 읽지 않습니다(기호 단계 some).
- 긴 이름은 한 줄 최대 길이에서 두 줄로 나뉩니다. 보기: filter-chips 47-54 · address-fields 187-188
- 검색 랜드마크 이름이 입력 이름과 같으면 「거래처 검색, 검색 랜드마크, 거래처 검색, 입력란」으로 두 번 읽습니다.
- role=switch가 label 안에 있으면 「스위치, 끔, 알림 받기, 알림 받기」로 이름과 글을 다 읽습니다(switch 전체). 같은 패턴의 체크상자는 이름 칸을 비워 「, ,」로 한 번만 읽습니다. NVDA가 switch를 다르게 다루는 것으로 봅니다(추정).
- aria-label이 보이는 글과 다른 라디오는 이름과 글을 다 읽습니다. 보기: segmented 「내 점수 1, 1」
- TagGroup(grid)은 「표, 행 n개, 열 1개」로 읽고 aria-labelledby 이름(「적용된 필터」)은 표 헤더에서 말하지 않습니다. 라벨 글은 바로 앞 줄에서 읽습니다.
- 날짜 필드 세그먼트(react-aria contentEditable spinbutton)을 「값조절기, 여러줄 입력, 편집 가능」으로 읽습니다.
  - `node_modules/.pnpm/react-aria@3.52.1…/react-aria/dist/private/datepicker/useDateSegment.mjs:352`
  - 읽기 전용 조각은 aria-readonly=true(같은 파일 350)인데도 「읽기 전용」을 말하지 않습니다.
  - 월 조각의 값 텍스트는 「11 – 11월」입니다.
- 페이지가 스크롤되며 DOM이 바뀌면 NVDA가 컨텍스트를 다시 읽습니다. back-to-top 63 「목록 끝, 영역 끝, 클릭 가능, 주요 내용 랜드마크, 긴 목록, …, 보기 29」가 그 예입니다(맨 위로 버튼이 나타난 때로 추정).
- 빈 목록은 「빈 목록, 목록」 · 「목록 끝」으로 읽습니다(file-button 85).

---

### button
후보 1
- **1 · 34** 「버튼, 사용불가, 수정처리 중」 · 보이는 글 「수정」과 숨긴 「처리 중」이 붙어 이름이 「수정처리 중」이 됩니다. 근거 4.1.2(이름) · 2.4.6. 출처 `components/button/Button.tsx:144`(공통 원인 A1). 32-33 「저장 중」은 pendingLabel을 보이는 글로 쓴 경우라 붙지 않습니다. 확신도 **높음**
- 데모 글: 28-29(「show Pending Label」 · 「spinner Placement」 prop 이름이 섞인 설명)
- 스크린 리더 동작: 45-47 긴 낱말은 그대로 읽힙니다.

### button-link
문제 없음(데모 글 1)
- 데모 글: 8 「새 탭에서 열기 (새 탭)」. 컴포넌트가 붙이는 「(새 탭)」과 데모 글 「새 탭에서 열기」가 겹칩니다. 컴포넌트 동작은 맞고, 겹침은 데모 이름 탓입니다(`app/(kui)/parts/_demos/button-link.tsx:38`).

### icon-button
문제 없음
- 15 「저장 — 저장 중」은 `copy.button.pendingName`(ko.ts:90)이 「 — 」로 잘 나눕니다.
- 17-18 비활성 이유가 옆 글로 따로 읽힙니다. aria-describedby로 묶였는지는 브라우즈 모드 재료로 판정할 수 없습니다(확인 못 함).

### button-group
후보 1
- **1 · 15** 「버튼, 사용불가, 보내기처리 중」 · button의 1과 같습니다. 출처 `components/button/Button.tsx:144`(A1). 확신도 **높음**
- 16 「사용불가, 링크, 내려받기」는 aria-disabled 링크로, 의도대로입니다.

### toggle-button
문제 없음. 「전환 버튼, 눌림/눌리지 않음」이 APG Button(toggle)과 맞습니다.

### save-toggle
문제 없음. 이름은 늘 「찜하기」이고 상태는 aria-pressed로 알립니다(APG toggle). 잠금은 「사용불가」로 읽습니다.
- 데모 글: 12-13 · 20

### copy-button
문제 없음
- 데모 글: 10 「빈 글 복사」 · 11 「짧게 보이기」

### print-button
후보 3
- **1 · 70** 「링크, 다음페이지」 · 숨긴 「 페이지」의 앞 공백이 사라져 붙습니다. 숫자 링크 「2 페이지」와도 형식이 다릅니다. 근거 4.1.2 · 2.4.6. 출처 `components/table/Pagination.tsx:188`(이전 버튼은 182 · 공통 원인 A2). 확신도 **높음**
- **2 · 9** 「사용불가, 링크, 현재 페이지, 견적서」 · 빵가루의 현재 항목을 「사용불가」로 읽습니다. APG Breadcrumb 예시는 현재 링크에 aria-current="page"만 줍니다. 출처 react-aria `breadcrumbs/useBreadcrumbItem.mjs:17 · 34`(isCurrent면 isDisabled → aria-disabled)를 쓰는 `components/nav/Breadcrumb.tsx:126-131`입니다. 확신도 중간
- **3 · 8** 「현재 위치, 탐색 랜드마크, 현재 위치, 목록」 · nav와 ol에 같은 이름을 줘서 두 번 읽습니다. 출처 `components/nav/Breadcrumb.tsx:115 · 119`. 코드 주석상 HeroUI 기본 영어 이름 「Breadcrumbs」를 오버라이드하려는 의도입니다. 확신도 낮음
- 데모 글: 14-64 열 이름 「열 1…」 · 65 「line-1 줄 메뉴」(`_demos/print-button.tsx:75` rowName이 id) · 10 「화면에서만」

### back-button
문제 없음. 링크와 버튼 역할이 쓰임(이동 · 동작)과 맞고, 이름은 label prop과 같습니다(`components/button/BackButton.tsx:50 · 83 · 97`).
- 데모 글: 10 · 23-24

### back-to-top
후보 1
- **1 · 전체** 맨 위로 버튼(「맨 위로」)이 186걸음 동안 한 번도 읽히지 않았습니다. 버튼은 body 끝에 포털로 붙고(`components/button/BackToTop.tsx:7`), 끝 표시(「클릭 가능」) 뒤에 있어 테스트가 거기까지 가지 않았을 수 있습니다. 결함인지 테스트 범위 탓인지 **확인 필요**합니다. 확신도 낮음
- 스크린 리더 동작: 63 컨텍스트를 다시 읽음(위 목록)
- 데모 글: 3-4 「아래 막대」 · 「알림」

### theme-toggle
문제 없음. 「다크 모드로 변경」은 동작 이름이고 눌림 상태를 함께 쓰지 않아 APG 규칙(이름을 바꾸거나 pressed 중 하나)과 맞습니다. 메뉴 버튼은 「화면 모드: 시스템 설정」으로 값을 이름에 넣습니다.

### busy-mark
후보 1
- **1 · 5** 「버튼, 사용불가, 저장저장 중」 · 「저장」과 숨긴 「저장 중」이 붙고 같은 낱말을 두 번 읽습니다. 근거 4.1.2 · 2.4.6. 출처 `components/button/Button.tsx:144`(A1 · 데모 `_demos/busy-mark.tsx:17-18`은 pendingLabel="저장 중"). 확신도 **높음**
- 3 「저장하는 중입니다」(role=status · `BusyMark.tsx:28`)는 괜찮습니다.

### checkbox
후보 3
- **1 · 15-17 · 20-22 · 47-50 · 54-57 외 다수** 「체크상자, 체크 안 함, , 주문 상태승인 출고 배송이 바뀔 때마다 보냅니다.」 · 라벨 「주문 상태」와 도움말 「승인 출고…」이 붙어 「상태승인」 · 「변경단가표가」 · 「답변담당자가」 · 「알림휴대폰」이 됩니다. 도움말이 이름 안에 들어가는 것도 문제입니다. 근거 4.1.2 · APG Checkbox(보충 설명은 describedby). 출처 `components/choice/Checkbox.tsx:186-191` + `choice.css:92-93`(A3). 확신도 **높음**
- **2 · 47-50** 「그룹 — 필수 거절」에서 낱개 체크상자 넷 모두 「필요함」입니다. 비활성 「문자 알림」(50)도 포함입니다. 「하나 이상」 규칙인데 각 상자가 필수라고 들립니다. 근거 1.3.1 · 4.1.2. 출처 `components/choice/Checkbox.tsx:179-180`(낱개에 validationBehavior="aria" · 주석 「없으면 aria-required가 빠진다」 — 낱개에 required를 포함하는 설계). 그룹(role=group)은 aria-required를 못 가지므로 51 「하나 이상 선택해 주십시오.」를 그룹 설명으로 묶는 쪽이 맞습니다(추정). 확신도 중간
- **3 · 24 · 40** 「일부 체크함」은 맞습니다(APG mixed). 문제는 아니고 기록만 합니다.
- 스크린 리더 동작: 「체크상자, 상태, , 글」의 빈 칸(이름 칸)은 label로 감싼 이름을 NVDA가 본문으로 읽는 패턴입니다(추정).
- 데모 글: 58 「그룹, 639」 · 63 「그룹, 640」(너비 이름) · 10 「05 20-5」 제목

### radio-group
후보 1
- **1 · 21-22 · 26-33 · 42-57 · 70-71 · 79-80** 「라디오 버튼, 체크 안 함, , 세금계산서사업자등록번호로 발행합니다.」 · 라벨과 도움말이 붙습니다(「세금계산서사업자」 · 「현금영수증휴대폰」). 근거 4.1.2 · APG Radio Group. 출처 `components/choice/RadioGroup.tsx:110-115` + `choice.css:92-93`(A3). 확신도 **높음**
- 20 「그룹, 필요함, 증빙」 · 55 「그룹, 입력 오류」처럼 radiogroup에 필수 · 오류가 포함되어 있습니다. 좋습니다.
- 스크린 리더 동작: radiogroup을 「그룹」으로 읽습니다.

### choice-card
후보 1
- **1 · 4-5 · 8-9 · 11-12 · 19-23 · 28-29 외 다수** 「라디오 버튼, 체크 안 함, , 월말 청구이번 달 한도에서 차감합니다.」 · 제목과 설명이 붙습니다(「청구이번」 · 「결제지금」 · 「외상한」 · 「적립금까닭을」 · 「상태바뀔」). 근거 4.1.2. 출처 `components/choice/ChoiceCard.tsx:206-210`. `{" "}`가 있는데도 `.kui-choice-card-text { display:grid }`(`choice.css:255-256`) 때문에 공백 마디가 버려집니다(A3). 확신도 **높음**
- 22 · 31 등 막힌 이유는 react-aria `Description`(`ChoiceCard.tsx:219-221`)로 묶여 있습니다. 괜찮습니다.
- 데모 글: 65 「그룹, 495」 · 88 「columns 이퀄 1 752」 등 너비 이름

### select
후보 3
- **1 · 35-36** 「오류」 → 「메뉴 버튼, 축소됨, 목록 열기, 부산 오류」 · isInvalid인 셀렉트가 입력 오류를 알리지 않습니다. 이 데모에는 오류 글도 없어(`_demos/select.tsx:162-163`) 오류라는 사실이 전혀 전해지지 않습니다. 25 「읽기 전용 + 오류」도 버튼에 상태가 없습니다. 같은 오류인 combo-box 45 · field 29는 「입력 오류」를 말합니다. 근거 4.1.2 · 3.3.1 · APG Select-Only Combobox(aria-invalid). 출처 `components/choice/select-base.tsx:65-70`(필수 · 읽기 전용만 이름에 넣고 오류는 뺌 · 공통 원인 B). 확신도 **높음**
- **2 · 14 · 18 · 22 · 24** 「바이어필수」 · 「국가필수」 · 「읽기 전용읽기 전용」 · 「읽기 전용 플러스 오류읽기 전용」 · 라벨 글 뒤의 숨긴 「필수」 · 「읽기 전용」이 붙어 읽힙니다. 버튼 이름(15 「선택해 주십시오 바이어 필수」)은 띄어져 있습니다. 근거 1.3.1 · 2.4.6. 출처 `components/choice/select-base.tsx:154`(A2). 확신도 **높음**
- **3 · 55 · 57 · 59-60 · 65** 「최신순— 정렬 변경」 · 숨긴 「 — 정렬 변경」의 앞 공백이 사라집니다. 대시를 읽지 않는 설정이면 「최신순정렬 변경」처럼 붙어 들릴 수 있습니다(추정). 출처 `components/choice/SortMenu.tsx:48`(A2). 확신도 중간
- 22-23 · 24-25의 「읽기 전용」 겹침 가운데 하나는 데모 라벨(label="읽기 전용")입니다. 데모 글

### combo-box
후보 2
- **1 · 42 · 49** 「콤보상자, 축소됨, 자동완성, 편집 가능, 목록 열기, 가온물류 남동센터」(읽기 전용 · 저장 중) · 읽기 전용 상태를 말하지 않고 「편집 가능」이라고 합니다. field 38은 같은 상태를 「읽기 전용」으로 읽습니다. 근거 4.1.2. kui는 `isReadOnly={f.isLocked}`(`components/choice/ComboBox.tsx:165`)를 전달하고, react-aria는 input에 readOnly를 답니다(`react-aria/dist/private/textfield/useTextField.mjs:60` · `combobox/useComboBox.mjs:222`). 그러니 Chrome이 role=combobox의 readonly를 내보내지 않는 것으로 봅니다(추정). 명시적인 aria-readonly="true"가 필요할 수 있습니다. 확신도 중간
- **2 · 55** 「빈줄」 · 비활성 필드의 설명 뒤에 빈 줄을 하나 읽습니다. 빈 칸 · 빈 글 요소로 추정하며 원본은 열지 않았습니다. 확신도 낮음
- 5 · 22 「거래처 선택 해제」 · 23 「거래처 보기 열기」처럼 지우기 · 열기 버튼 이름에 필드 이름이 들어 있습니다. 좋습니다.
- 데모 글: 3 · 8 · 13 「(친 채 머묾)」 등 라벨

### multi-select
후보 1
- **1 · 16 · 21** 「받을 상태필수」 · 「읽기 전용읽기 전용」 · select 2와 같습니다. 출처 `components/choice/select-base.tsx:154`(A2). 확신도 **높음**
- 오류 데모가 없어 select 1(오류 상태 빠짐)은 이 페이지에서 확인 못 했습니다. 같은 `select-base.tsx`를 쓰므로 같을 것으로 추정합니다.

### switch
문제 없음(스크린 리더 동작 1)
- 전 줄 「스위치, 끔, 알림 받기, 알림 받기」의 두 번 읽기는 위 「낭독기 동작」으로 분류했습니다. `components/choice/Switch.tsx:66-75`는 Checkbox와 같은 label 감싸기이고, aria-label은 겹쳐 주지 않습니다.
- 「켬/끔」 · 사용불가 · 읽기 전용(21-22 라벨 「읽기 전용」은 데모 글)은 괜찮습니다.

### segmented-control
후보 1(데모 글)
- **1 · 27** 「라디오 버튼, 체크 안 함, , 일 본 어」 · 데모 보기 「日本語」(`_demos/segmented-control.tsx:18`)에 lang="ja"가 없어 한국어 음성이 한자음으로 한 글자씩 읽습니다. 근거 3.1.2(AA · 요청 목록 밖). 출처는 데모입니다. 컴포넌트에는 보기별 lang을 전달할 자리가 없는 것으로 추정합니다. 확신도 중간
- 「내 점수 1, 1」은 스크린 리더 동작입니다.

### filter
후보 3
- **1 · 17 · 18 · 23 · 25** 「버튼, 축소됨, 상태배송 중」 · 「기간최근 7일」 · 「상태취소」 · 「거래처온누리…」 · 필터 이름과 고른 값이 붙습니다. 26 「Customer Pneumono…」는 영문이라 띄어 들립니다. 근거 4.1.2 · 2.4.6. 출처 `components/choice/FilterPick.tsx:62-68`. 막대가 aria-hidden이고 `.kui-filter-pick-in`이 inline-flex라 항목 사이 공백이 없습니다(A3). 확신도 **높음**
- **2 · 3** 「주문 필터, 검색 랜드마크, 주문 검색, 검색 랜드마크」 · 검색 랜드마크 안에 검색 랜드마크가 또 있습니다. 랜드마크 목록에 같은 성격이 겹쳐 나옵니다. 근거 1.3.1 · ARIA landmark 쓰임(APG Landmark Regions). 출처 `components/choice/FilterBar.tsx:22` role="search"와 `components/input/SearchField.tsx:131` role="search"입니다. 확신도 중간
- **3 · 40-42** 「링크, 친환경」 · 「링크, 당일 출고」 · 「링크, 재고 있음만」 · 「켜고 끄기」 · 「체크 줄」(kind="check")인데 꺼짐 상태가 들리지 않습니다. 켜짐은 aria-current="true"(「현재 항목」)로만 알리는데, aria-current는 여럿 가운데 하나인 현재 항목을 뜻합니다. 체크 상태와 다릅니다. 근거 4.1.2 · 1.3.1. 출처 `components/choice/FilterPanel.tsx:76 · 89`(`_demos/filter.tsx:249-258`에서 켜진 것만 isCurrent). 확신도 중간
- 데모 글: 46 「wait」 · 48-58 「24」(개수)

### filter-chips
후보 1
- **1 · 12 · 29 · 34 · 39 · 76** 「결과 24건, 슬래시 전체 312건」 · 「/」를 「슬래시」로 읽습니다. 「전체 312건 중 24건」처럼 낭독 글을 따로 두는 쪽이 자연스럽습니다. 근거 1.3.1(의미 전달 · 약함). 출처 `components/choice/FilterChips.tsx:250`. 확신도 낮음
- 칩 행 grid · 칩 지우기 버튼 이름(「재고 있음 필터 해제」) · 링크 스타일 목록은 괜찮습니다.
- 데모 글: 13 「목록」(`_demos/filter-chips.tsx:43`) · 40 「결과 7건」

### status-tabs
문제 없음. nav 랜드마크와 aria-current="page"(「현재 페이지」)가 있고, 개수는 이름에 띄어져 있습니다(「승인 대기 5」).
- 데모 글: 10 「전체」 · 24

### field
후보 2
- **1 · 10 · 17** 「제목, 수준 2, 별표 폼 (기본)」 · 수준 2 영역 안에서 폼 그룹 제목이 또 수준 2입니다. 근거 1.3.1. 출처 `components/input/FormFrame.tsx:79` headingLevel 기본 2. 데모가 headingLevel을 주지 않았고, 앱에서는 h1 바로 아래라 맞을 수 있습니다. 확신도 낮음
- **2 · 43-44** 「칸 pending」 → 「입력란, 읽기 전용」 · 저장 중이 읽기 전용으로만 들리고 처리 중이라는 알림은 없습니다. 근거 4.1.2(약함). 출처 `components/input/field-shell.tsx:189` `isReadOnly={isReadOnly || isPending}`. 확신도 낮음
- 12 · 16 「필요함」 · 29 「입력 오류」 · 38 「읽기 전용」 · 41 「사용불가」는 괜찮습니다. 단위 「원」(132 · 157)은 aria-describedby로 묶여 있습니다(`field-shell.tsx:150-152`).
- 데모 글: 8 「메모, 입력란, 메모」(`_demos/field.tsx:92` aria-label=placeholder) · 23-61 「칸 plain」 등 상태 이름 · 105 「manager 골뱅이 example com」
- 스크린 리더 동작: 112 「하이픈 (대시-)」

### form-frame
후보 1
- **1 · 29 · 35** 「묶음이 둘인 폼, 서식, 제목, 수준 2, 담당자」 · field 1과 같습니다(`FormFrame.tsx:79`). 확신도 낮음
- 8 「배송 정보, 서식」은 이름 있는 form 랜드마크라 괜찮습니다.
- 데모 글: 3-7 「서버의 답」 버튼 · 20 「0 0」

### text-area
문제 없음(기호 1)
- 22 「4 슬래시 30」 · 글자 수의 「/」를 「슬래시」로 읽습니다. 스크린 리더 동작이지만 filter-chips 1과 같은 패턴입니다. 확신도 낮음
- 데모 글: 167 「,0」

### amount-input
문제 없음
- 「원」 · 「퍼센트」 단위는 aria-describedby로 묶여 있습니다(`components/input/AmountInput.tsx:112 · 133 · 158` → `field-shell.tsx:150-152`).
- 데모 글: 3-5 설명 · 26 · 33 「비어 있음」(`_demos/amount-input.tsx:157 · 180` placeholder) · 12 「null」 · 84 「null 0」

### quantity-field
후보 1
- **1 · 4 · 14 · 33 · 48 · 62** 「버튼, 사용불가, 제주 감귤 수량 줄이기 — 최소 주문 수량 10묶음이라 더 줄일 수 없습니다」 · 비활성 이유를 접근 가능한 이름에 넣어 이름이 깁니다. 근거 2.4.6. APG에서 이름은 짧게, 이유는 설명(aria-describedby)으로 둡니다. 출처 `components/copy/ko.ts:116 · 120`. 확신도 낮음
- 「번호 필드, 입력 오류 · 읽기 전용 · 사용불가」 상태와 증감 버튼 이름(상품 이름 포함)은 괜찮습니다.
- 데모 글: 「상품 five」 · 「상품 d-1」 등 데모 이름 · 139 「Na N 0」

### date-field
문제 없음(스크린 리더 · 라이브러리 동작)
- 「값조절기, 여러줄 입력」 · 읽기 전용 조각의 「읽기 전용」 빠짐 · 「11 – 11월」은 위 「낭독기 동작」 항목입니다(react-aria).
- 31 「달력 열기 납품 희망일」 버튼 이름에 필드 이름이 들어 있습니다. 115-117 필수 · 72-74 오류도 세그먼트마다 포함됩니다.
- 20-22 「년, 이름표 없는 날짜」: 라벨 없는 데모에서 세그먼트 이름은 「년」인데 자리 표시자는 「연도」입니다. 낱말이 어긋나지만 react-aria 세그먼트 이름으로 추정합니다. 확신도 낮음
- 데모 글: 25 「2026-11-25」 · 59

### date-range
문제 없음
- 3 「섹션, 주문 기간, 그룹, 시작일」처럼 그룹과 시작 · 종료 이름이 있습니다. 상태는 date-field와 같습니다.
- 데모 글: 13 「from : , to :」 · 「기간 plain」 등

### search-field
문제 없음(filter 2와 관련)
- 3 · 37 등 「돋보기 단추가 입력보다 먼저」는 layout="leading"(`components/input/SearchField.tsx:184`)의 시각 순서와 같습니다(1.3.2 맞음).
- 39 「5개」 · 76 「3개」는 aria-live 결과 글(`SearchField.tsx:221-227` · aria-live 223)입니다.
- 검색 랜드마크가 필드마다 생기는 것(`SearchField.tsx:131`)은 페이지에 검색 필드가 여럿이면 랜드마크가 많아집니다. filter 2 참고 · 확신도 낮음

### file-field
후보 2
- **1 · 5 · 12** 「버튼, 필요함, 입력 오류, 사업자등록증: 선택된 파일 없음」 · 아무것도 하지 않은 첫 화면에서 필수 파일 필드가 「입력 오류」로 읽힙니다. 데모는 isInvalid를 주지 않았습니다(`_demos/file-field.tsx:20-24 · 58-64`). 필수가 아닌 필드(18)는 오류가 없습니다. 근거 4.1.2 · 3.3.1(이른 오류). 출처 `components/input/FileField.tsx:275` 네이티브 `required`입니다. 빈 필수 파일 입력을 Chrome이 :invalid로 내보내는 것으로 봅니다(추정 · Field 묶음은 validationBehavior="aria"라 없음). 확신도 **높음**(현상) · 원인은 추정
- **2 · 4-5 · 11-12 · 17-18 외 모든 필드** 「선택한 파일 없음」 → 「버튼, … 사업자등록증: 선택된 파일 없음」 · 컴포넌트의 상태 글(보이는 글)과 Chrome 파일 입력의 기본 이름(「선택된 파일 없음」)을 같은 뜻으로 두 번 읽고 낱말도 다릅니다(「선택한」 · 「선택된」). 상태 글은 aria-describedby에도 들어가 있어(`FileField.tsx:279-281`) 포커스가 가면 세 번 들릴 수 있습니다(추정). 근거 4.1.2 · 2.4.6. 출처 `components/input/FileField.tsx:252-257 · 268-286`. 확신도 중간
- 데모 글: 45 「이름표 없는 파일」

### file-button
후보 2
- **1 · 56** 「버튼, 다시 시도」(계획서 pdf 항목) · 다른 항목 버튼은 「견적서 pdf 업로드 취소」 · 「포장명세서 pdf 교체」 · 「사진 heic 삭제」처럼 파일 이름을 넣습니다. 다시 시도만 파일 이름이 없어 여러 항목에서 무엇을 다시 하는지 모릅니다. 근거 2.4.6 · 4.1.2(APG: 반복 동작 버튼은 대상 포함). 출처 `components/input/FileList.tsx:144` `<RetryButton onRetry={a.onRetry} />`에 label이 없습니다(120 · 129 · 138 · 148은 x.name 포함). 확신도 **높음**
- **2 · 53-54** 「버튼, 사진 heic 삭제」 → 「PDF 파일만 첨부할 수 있습니다.」 · 거절된 파일의 오류임을 아이콘(StatusIcon)으로만 보이고 「오류」라는 낱말이나 상태가 없습니다. 글 자체가 뜻을 전해 약한 문제입니다. 근거 1.3.1. 출처 `components/input/FileList.tsx:168-172`. 확신도 낮음
- 34 · 38 「진행률 막대, 42」 다음 「올리는 중 42 퍼센트」는 같은 값을 두 번 읽습니다(진행 바 + 보이는 글). 스크린 리더 동작에 가깝습니다.
- 데모 글: 72-74 「uploading」 · 「done」 · 「error」 버튼

### address-fields
후보 2
- **1 · 5-6 · 9-10 · 20-21 외** 「입력란, 읽기 전용, 필요함」 → 「눌러서 우편번호 검색」 · 읽기 전용 입력이 누르면(클릭 · Enter · Space) 검색 다이얼로그를 여는 버튼처럼 동작하는데 역할은 입력란입니다. 「눌러서」는 포인터 말투입니다. 바로 옆에 진짜 「우편번호 검색」 버튼이 있어 기능은 잃지 않습니다. 근거 4.1.2(역할-동작 어긋남) · APG Button/Dialog. 출처 `components/input/AddressFields.tsx:201-211`(trigger) · `233-240`(description) · `ko.ts:193`. 확신도 중간
- **2 · 51** 「우편번호 검색 으로 우편번호를 넣어 주십시오 (숫자 5자리) .」 · 「」 괄호를 읽지 않아 「검색 으로」처럼 끊겨 들립니다. 기호가 낭독에 어색합니다. 출처 `components/copy/ko.ts:198`. 확신도 낮음
- 50 · 54 · 57 「입력 오류」 · 89-94 「사용불가」 · 100-105 「읽기 전용」은 괜찮습니다.
- 데모 글: 3 설명 · 14 등 「zip : , address : , detail :」 · 「0」 「1」

---

## 확신도 높음만(페이지:번호)

- button:1 — 「수정처리 중」 처리 중 시각적으로 숨긴 텍스트가 붙음(Button.tsx:144)
- button-group:1 — 「보내기처리 중」 같은 원인(Button.tsx:144)
- busy-mark:1 — 「저장저장 중」 같은 원인(Button.tsx:144)
- print-button:1 — 「다음페이지」 숨긴 「 페이지」 앞 공백이 사라짐(Pagination.tsx:182 · 188)
- checkbox:1 — 라벨과 도움말이 붙어 이름이 됨 「주문 상태승인…」(Checkbox.tsx:186-191 · choice.css:92)
- radio-group:1 — 「세금계산서사업자등록번호로…」 같은 패턴(RadioGroup.tsx:110-115)
- choice-card:1 — 「월말 청구이번 달…」 `{" "}`가 grid에서 버려짐(ChoiceCard.tsx:206-210 · choice.css:255)
- select:1 — 오류 셀렉트가 「입력 오류」를 알리지 않음(select-base.tsx:65-70)
- select:2 — 「바이어필수」 · 「읽기 전용읽기 전용」 라벨 글이 붙음(select-base.tsx:154)
- multi-select:1 — 「받을 상태필수」 같은 원인(select-base.tsx:154)
- filter:1 — 「상태배송 중」 · 「기간최근 7일」 필터 이름과 값이 붙음(FilterPick.tsx:62-68)
- file-field:1 — 필수 파일 필드가 첫 화면부터 「입력 오류」(FileField.tsx:275 네이티브 required · 원인 추정)
- file-button:1 — 파일 목록의 「다시 시도」만 파일 이름이 없음(FileList.tsx:144)
