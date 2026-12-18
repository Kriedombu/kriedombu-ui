// 사용법 — 입력(13-27 · 109) · 원문 docs/명세/20-입력.md
import type { Usage } from "../usage.ts"

export const INPUT: Record<string, Usage> = {
  field: {
    when: "한 줄 글을 받을 때 — 라벨 · 도움말 · 오류 · 주의를 함께",
    avoid:
      "여러 줄은 TextArea · 수는 AmountInput · QuantityField · 값이 정해져 있으면 Select",
    props: [
      {
        name: "label",
        of: "Field",
        note: "라벨(필수 — 필드의 접근 가능한 이름)",
      },
      { name: "description", of: "Field", note: "아래 도움말" },
      {
        name: "errorMessage",
        of: "Field",
        note: "오류 글 — 도움말 위치에 나와 아래가 밀리지 않음",
      },
      {
        name: "width",
        of: "Field",
        note: "필드 너비 — full(1/1 · 기본) · half(1/2) · quarter(1/4)",
      },
      {
        name: "isRequired",
        of: "Field",
        note: "필수 — 별표는 보이고 읽기는 aria-required",
      },
    ],
    code: `import { Field } from "kriedombu-ui"

<Field label="상호" name="company" isRequired errorMessage={errors.company} />
<Field label="담당자" name="manager" width="half" />`,
  },
  "form-frame": {
    when: "저장하는 폼 하나의 템플릿 — 필드 그룹 · 결과 안내 · 끝 버튼 그룹",
    avoid:
      "다이얼로그 안의 필드 몇 개는 FormDialog · 패널 안에서 보다가 고치면 EditableSection",
    props: [
      { name: "onSubmit", of: "FormFrame", note: "제출할 때" },
      {
        name: "action",
        of: "FormFrame",
        note: "받는 곳(주소 · 서버 함수) — 있으면 하이드레이션 전에도 브라우저가 보냄(주소는 기본 POST) · 없으면 하이드레이션 전 제출을 템플릿이 막고 하이드레이션 후엔 onSubmit만",
      },
      {
        name: "notice",
        of: "FormFrame",
        note: "맨 위 결과 · 거절 안내 슬롯",
      },
      { name: "actions", of: "FormFrame", note: "끝 버튼 그룹" },
      {
        name: "requiredMark",
        of: "FormFrame",
        note: "필수 표시 방식 — 필드마다 별표 · 필수가 아닌 필드에 「선택」",
      },
    ],
    code: `import { Button, Field, FormFrame, FormSection } from "kriedombu-ui"

<FormFrame aria-label="배송 정보" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <FormSection title="받는 분">
    <Field label="이름" name="name" isRequired />
  </FormSection>
</FormFrame>`,
  },
  "text-area": {
    when: "여러 줄 글 — 요청 사항 · 사유 · 메모",
    avoid: "한 줄이면 Field",
    props: [
      { name: "rows", of: "TextArea", note: "처음 줄 수" },
      { name: "autoGrow", of: "TextArea", note: "글이 늘면 필드도 늘어남" },
      { name: "showCount", of: "TextArea", note: "글자 수(「15 / 100」)" },
      { name: "maxLength", of: "TextArea", note: "최대 글자 수" },
    ],
    code: `import { TextArea } from "kriedombu-ui"

<TextArea label="요청 사항" name="memo" rows={3} showCount maxLength={200} />`,
  },
  "amount-input": {
    when: "자유롭게 치는 수 — 금액 · 재고 · 도수 · 중량",
    avoid: "−/+ 버튼이 있는 주문 수량은 QuantityField",
    props: [
      {
        name: "unit",
        of: "AmountInput",
        note: "필드 뒤 단위(「원」 · 「kg」)",
      },
      {
        name: "maxFractionDigits",
        of: "AmountInput",
        note: "소수 자리 수(0이면 정수만)",
      },
      {
        name: "groupOnBlur",
        of: "AmountInput",
        note: "필드를 떠날 때 세 자리 쉼표 · 앞자리 0 정리(치는 동안은 그대로)",
      },
      {
        name: "errorMessage",
        of: "AmountInput",
        note: "앱의 검사 글(「100원 이상」) — 떠날 때 · 저장할 때 알리고 고치면 바로 거둠",
      },
    ],
    code: `import { AmountInput } from "kriedombu-ui"

<AmountInput
  label="공급 단가"
  name="price"
  unit="원"
  maxFractionDigits={0}
  onBlur={() => setChecked(true)}
  errorMessage={checked && price < 100 ? "공급 단가는 100원 이상이어야 합니다." : undefined}
/>`,
  },
  "quantity-field": {
    when: "−/+와 직접 입력으로 주문 수량을 받을 때 — 최소와 단위가 있음",
    avoid: "자유로운 수는 AmountInput",
    props: [
      {
        name: "itemName",
        of: "QuantityField",
        note: "품목 이름 — 읽는 이름에 붙음",
      },
      { name: "minValue", of: "QuantityField", note: "최소 주문 수" },
      { name: "step", of: "QuantityField", note: "묶음 단위(6병씩)" },
      { name: "onChange", of: "QuantityField", note: "수가 바뀔 때" },
    ],
    code: `import { QuantityField } from "kriedombu-ui"

<QuantityField itemName="준마이 720ml" minValue={6} step={6} value={qty} onChange={setQty} />`,
  },
  "date-field": {
    when: "날짜 하나를 년 · 월 · 일 세그먼트로 받을 때(달력 패널은 선택)",
    avoid: "기간은 DateRange · 시각은 TimeField",
    props: [
      {
        name: "withCalendar",
        of: "DateField",
        note: "달력 패널 버튼을 붙임",
      },
      { name: "minValue", of: "DateField", note: "선택할 수 있는 첫날" },
      { name: "value", of: "DateField", note: "값(「2026-12-01」 형식)" },
      { name: "onChange", of: "DateField", note: "바뀔 때" },
      {
        name: "options",
        of: "dateText",
        note: "날짜 글의 형식 — 숫자 「2026.10.12」(기본) · monthDay 「10월 12일」 · long 「2026년 10월 12일」 · short 「10.12」 · weekday 「(월)」 · today와 다른 해만 연도. 표 · 목록 항목 · 카드 · 헤더 meta는 숫자, 정의 목록 · 안내 문장 · 기간은 월일, 차트 축 · 툴팁 · 글 요약의 기간은 짧은 형식. 하이픈 「2026-10-12」 · 24시간은 내지 않음",
      },
    ],
    code: `import { DateField, dateText } from "kriedombu-ui"

<DateField label="희망 납기" name="due" withCalendar />
<p>{dateText(due, { style: "monthDay", weekday: true, today })}까지 받습니다.</p>`,
  },
  "date-range": {
    when: "시작과 끝 날짜 둘을 받을 때",
    avoid:
      "날짜 하나는 DateField · 필터 바에서 「오늘 · 최근 7일」 같은 미리 정한 범위와 적용까지 한 칸이면 DateRangePicker",
    props: [
      { name: "label", of: "DateRange", note: "그룹 이름" },
      { name: "value", of: "DateRange", note: "{ from, to }(제어됨)" },
      { name: "onChange", of: "DateRange", note: "바뀔 때" },
      { name: "withCalendar", of: "DateRange", note: "달력 패널 버튼을 붙임" },
      {
        name: "width",
        of: "DateRange",
        note: "full(기본 — 폼) · half · quarter · fit(필드 둘 × 140 · 사이 「~」 · 두 칸 라벨 숨김 — 필터 바 · 툴바)",
      },
    ],
    code: `import { DateRange } from "kriedombu-ui"

<DateRange label="주문일" name="period" value={range} onChange={setRange} />`,
  },
  "date-range-picker": {
    when: "필터 바 · 툴바에서 기간 하나를 버튼 한 칸으로 — 미리 정한 범위 · 시작 · 종료 입력 · 범위 달력을 창에서 고르고 적용",
    avoid:
      "폼에서 시작 · 종료를 바로 치면 DateRange · 목록 하나를 고르면 FilterPick",
    props: [
      {
        name: "label",
        of: "DateRangePicker",
        note: "버튼 글 · 창 이름(「기간」)",
      },
      {
        name: "value",
        of: "DateRangePicker",
        note: '적용한 { from, to } — 비면 ""',
      },
      {
        name: "onChange",
        of: "DateRangePicker",
        note: "적용 · 해제할 때만(창 안에서 고르는 동안은 부르지 않음)",
      },
      {
        name: "presets",
        of: "DateRangePicker",
        note: "미리 정한 범위 { label, value }[] — 앱이 오늘에서 계산(짧은 것부터)",
      },
      {
        name: "minValue",
        of: "DateRangePicker",
        note: "선택할 수 있는 기간(maxValue와 함께)",
      },
    ],
    code: `import { DateRangePicker, FilterBar } from "kriedombu-ui"

<FilterBar label="주문 필터">
  <DateRangePicker label="기간" presets={presets} value={range} onChange={setRange} />
</FilterBar>`,
  },
  "search-field": {
    when: "검색어를 받아 적는 대로(0.3초 뒤) 또는 Enter · 버튼으로 알릴 때",
    avoid:
      "값 하나를 찾아 선택하면 ComboBox · 목록 주소 다루기는 앱 공용 useListQuery",
    props: [
      { name: "onSearch", of: "SearchField", note: "검색어가 정해질 때" },
      {
        name: "isInstant",
        of: "SearchField",
        note: "적는 대로 — false면 Enter · 버튼으로만",
      },
      {
        name: "fields",
        of: "SearchField",
        note: "검색 종류(「전체 · 주문 번호」) — 필드 앞에",
      },
      { name: "placeholder", of: "SearchField", note: "빈 필드의 안내 글" },
    ],
    code: `import { SearchField } from "kriedombu-ui"

<SearchField label="주문 검색" placeholder="주문 번호 · 거래처" onSearch={search} />`,
  },
  "file-field": {
    when: "폼에 포함하는 파일 필드(점선) — 고르고 검사해 앱에 전달(저장 · 업로드는 앱)",
    avoid: "버튼 하나로 고르면 FileButton · 사진 순서 관리는 PhotoManager",
    props: [
      { name: "accept", of: "FileField", note: "받을 형식(「.pdf,.png」)" },
      { name: "maxSize", of: "FileField", note: "최대 크기(바이트)" },
      { name: "multiple", of: "FileField", note: "여러 파일" },
      {
        name: "onFilesChange",
        of: "FileField",
        note: "검사를 지난 파일 목록을 받음",
      },
    ],
    code: `import { FileField } from "kriedombu-ui"

<FileField label="사업자등록증" name="license" accept=".pdf,.png" onFilesChange={setFiles} />`,
  },
  "file-button": {
    when: "버튼 하나 + 옆 글로 파일을 고를 때(어드민 CSV · 다이얼로그 안) · 파일마다 상태 목록",
    avoid: "폼에 포함하는 필드는 FileField",
    props: [
      { name: "buttonLabel", of: "FileButton", note: "버튼 글" },
      { name: "accept", of: "FileButton", note: "받을 형식" },
      {
        name: "resultText",
        of: "FileButton",
        note: "옆에 남는 결과 글",
      },
      {
        name: "items",
        of: "FileList",
        note: "파일마다 상태 — 업로드 중 · 완료 · 거절 · 실패",
      },
    ],
    code: `import { FileButton, FileList } from "kriedombu-ui"

<FileButton label="거래처 CSV" buttonLabel="파일 선택" accept=".csv" onFilesChange={upload} />
<FileList items={files} />`,
  },
  "address-fields": {
    when: "우편번호 + 주소(검색으로 채움) + 상세 주소 세 필드를 받을 때",
    avoid: "주소 한 줄만 보이면 DetailList",
    props: [
      {
        name: "postcode",
        of: "AddressFields",
        note: "우편번호 다이얼로그를 여는 법 — 앱이 넣음(패키지는 서비스를 호출하지 않음)",
      },
      { name: "value", of: "AddressFields", note: "{ zip, address, detail }" },
      { name: "errors", of: "AddressFields", note: "필드마다 오류 글" },
      { name: "isRequired", of: "AddressFields", note: "필수(기본 켬)" },
    ],
    code: `import { AddressFields } from "kriedombu-ui"

<AddressFields postcode={postcode} value={address} onChange={setAddress} />`,
  },
  "bank-field": {
    when: "목록에서 은행을 선택하고, 없으면 「기타(직접 입력)」로 이름을 받을 때",
    avoid: "계좌 번호 · 예금주는 Field",
    props: [
      { name: "banks", of: "BankField", note: "은행 이름 목록" },
      { name: "value", of: "BankField", note: "{ bank, other }(제어됨)" },
      {
        name: "otherMaxLength",
        of: "BankField",
        note: "직접 입력 필드의 최대 글자 수",
      },
    ],
    code: `import { BankField } from "kriedombu-ui"

<BankField banks={["국민은행", "신한은행"]} name="bank" value={bank} onChange={setBank} />`,
  },
  "character-count": {
    when: "글자 수를 「15 / 100」으로 보일 때 — Field · TextArea의 옵션",
    avoid: "따로 두지 않음 — 필드의 showCount를 켬",
    props: [
      { name: "showCount", of: "TextArea", note: "글자 수를 보임" },
      { name: "maxLength", of: "TextArea", note: "최대 — 넘게 적을 수 없음" },
      {
        name: "countMax",
        of: "TextArea",
        note: "보이는 최대(막지는 않음)",
      },
      {
        name: "countBy",
        of: "TextArea",
        note: "세는 법 — utf16 · codepoint · grapheme(보이는 글자) · 함수",
      },
    ],
    code: `import { TextArea } from "kriedombu-ui"

<TextArea label="메모" name="memo" showCount maxLength={100} />`,
  },
  "password-field": {
    when: "비밀번호를 가려 받고, 눌러서 볼 때",
    avoid: "다른 글 필드에는 쓰지 않음 — Field",
    props: [
      {
        name: "autoComplete",
        of: "PasswordField",
        note: "current-password · new-password",
      },
      { name: "description", of: "PasswordField", note: "규칙 안내" },
      { name: "errorMessage", of: "PasswordField", note: "오류 글" },
    ],
    code: `import { PasswordField } from "kriedombu-ui"

<PasswordField label="새 비밀번호" name="pw" autoComplete="new-password" />`,
  },
  "otp-field": {
    when: "문자로 받은 인증번호 여섯 자리를 받을 때(붙여 넣기 · 자동 채움 됨)",
    avoid: "다른 숫자는 Field · AmountInput",
    props: [
      { name: "label", of: "OTPField", note: "라벨" },
      { name: "maxLength", of: "OTPField", note: "자리 수(기본 6)" },
      { name: "onComplete", of: "OTPField", note: "다 채웠을 때" },
      { name: "errorMessage", of: "OTPField", note: "오류 글" },
    ],
    code: `import { OTPField } from "kriedombu-ui"

<OTPField label="인증번호" name="otp" onComplete={verify} />`,
  },
  "time-field": {
    when: "시각 하나를 시 · 분 세그먼트로 받을 때(옆에 「오전 | 오후」)",
    avoid: "날짜는 DateField",
    props: [
      {
        name: "hourCycle",
        of: "TimeField",
        note: "12(기본 · 오전/오후) · 24(오전/오후 없음)",
      },
      { name: "value", of: "TimeField", note: "값(제어됨)" },
      { name: "onChange", of: "TimeField", note: "바뀔 때" },
      { name: "minValue", of: "TimeField", note: "가장 이른 시각" },
      {
        name: "value",
        of: "dateTimeText",
        note: "날짜 + 시각 글 「2026.12.07 오전 9:05」 — 시각이 든 ISO(Z · +09:00은 서울 시각) · 시각은 timeText와 같은 12시간. 하이픈 · 24시간은 내지 않음",
      },
    ],
    code: `import { TimeField, dateTimeText } from "kriedombu-ui"

<TimeField label="방문 시각" name="time" />
<p>마지막 로그인 {dateTimeText(lastLoginAt)}</p>`,
  },
  slider: {
    when: "범위 안의 값을 끌어서 정할 때(정확한 값은 AmountInput을 함께)",
    avoid:
      "정확한 수만 필요하면 AmountInput · 점수 선택은 SegmentedControl(score)",
    props: [
      { name: "minValue", of: "Slider", note: "최소" },
      { name: "maxValue", of: "Slider", note: "최대" },
      { name: "step", of: "Slider", note: "한 칸" },
      { name: "formatValue", of: "Slider", note: "오른쪽에 보일 값 텍스트" },
    ],
    code: `import { Slider } from "kriedombu-ui"

<Slider label="도수" minValue={0} maxValue={20} step={0.5} value={abv} onChange={setAbv} />`,
  },
  "input-group": {
    when: "필드 앞 · 뒤에 단위 · 「https://」 같은 글이나 버튼 하나를 붙일 때",
    avoid: "검색 필드는 SearchField · 우편번호 버튼은 AddressFields",
    props: [
      { name: "prefix", of: "InputGroup", note: "필드 앞 글" },
      { name: "suffix", of: "InputGroup", note: "필드 뒤 글 · 버튼" },
      { name: "isNumeric", of: "InputGroup", note: "수 필드 — 오른쪽 정렬" },
      { name: "prefix", of: "Field", note: "Field에서 바로 쓰는 앞 글" },
    ],
    code: `import { Field } from "kriedombu-ui"

<Field label="홈페이지" name="site" prefix="https://" />`,
  },
}
