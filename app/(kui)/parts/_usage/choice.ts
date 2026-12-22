// 사용법 — 선택(28-38) · 원문 docs/명세/10-버튼-선택.md
import type { Usage } from "../usage.ts"

export const CHOICE: Record<string, Usage> = {
  checkbox: {
    when: "여러 개 가운데 여럿을 선택하거나, 동의 하나를 받을 때",
    avoid:
      "하나만 선택하면 RadioGroup · SegmentedControl · 누르는 즉시 적용되면 Switch",
    props: [
      {
        name: "options",
        of: "CheckboxGroup",
        note: "옵션 목록 — { value, label, help? }",
      },
      { name: "value", of: "CheckboxGroup", note: "선택한 값 목록(제어됨)" },
      {
        name: "isIndeterminate",
        of: "Checkbox",
        note: "일부만 선택(「모두 선택」 체크박스)",
      },
      {
        name: "errorMessage",
        of: "CheckboxGroup",
        note: "오류 글 — 도움말 위치에 나옴",
      },
    ],
    code: `import { Checkbox, CheckboxGroup } from "kriedombu-ui"

<Checkbox name="agree" isRequired>약관에 동의합니다</Checkbox>
<CheckboxGroup
  label="받을 알림"
  name="notice"
  options={[{ value: "mail", label: "메일" }, { value: "sms", label: "문자" }]}
/>`,
  },
  "radio-group": {
    when: "둘에서 넷 가운데 하나를 선택하고 다른 보기도 함께 보일 때",
    avoid:
      "5개 이상은 Select · 짧은 보기 한 줄은 SegmentedControl · 설명이 큰 보기는 ChoiceCard",
    props: [
      { name: "label", of: "RadioGroup", note: "그룹 이름" },
      {
        name: "options",
        of: "RadioGroup",
        note: "옵션 목록 — { value, label }",
      },
      { name: "value", of: "RadioGroup", note: "선택한 값(제어됨)" },
      {
        name: "orientation",
        of: "RadioGroup",
        note: "vertical(기본) · horizontal",
      },
    ],
    code: `import { RadioGroup } from "kriedombu-ui"

<RadioGroup
  label="배송 방법"
  name="ship"
  options={[{ value: "parcel", label: "택배" }, { value: "pickup", label: "방문 수령" }]}
  defaultValue="parcel"
/>`,
  },
  "choice-card": {
    when: "아이콘 · 제목 · 설명이 있는 큰 보기를 선택할 때 — 결제 방법 · 받을 알림",
    avoid:
      "글 한 줄 보기는 RadioGroup · SegmentedControl · 다른 화면으로 가면 LinkCard",
    props: [
      {
        name: "type",
        of: "ChoiceCard",
        note: "single(기본 · 하나) · multiple(여럿)",
      },
      {
        name: "options",
        of: "ChoiceCard",
        note: "옵션 목록 — 제목 · 설명 · 아이콘",
      },
      {
        name: "columns",
        of: "ChoiceCard",
        note: "한 행의 열 — auto(기본 · 들어가는 만큼) · 1 · 2(640부터 둘)",
      },
      { name: "onChange", of: "ChoiceCard", note: "선택이 바뀔 때" },
      { name: "value", of: "ChoiceCard", note: "선택한 값(제어됨)" },
    ],
    code: `import { ChoiceCard } from "kriedombu-ui"

<ChoiceCard label="결제 방법" name="pay" options={PAY_OPTIONS} />`,
  },
  select: {
    when: "보기 5개 이상에서 하나를 펼쳐 선택할 때 · 정렬(SortMenu)",
    avoid:
      "찾아야 하면 ComboBox · 여럿이면 MultiSelect · 2-4개는 RadioGroup · SegmentedControl",
    props: [
      { name: "options", of: "Select", note: "옵션 목록 — { value, label }" },
      { name: "value", of: "Select", note: "선택한 값(제어됨)" },
      {
        name: "width",
        of: "Select",
        note: "필드 너비 — full · half · quarter · fit",
      },
      { name: "options", of: "SortMenu", note: "정렬 보기 — 목록 위 오른쪽" },
    ],
    code: `import { Select } from "kriedombu-ui"

<Select label="거래처 등급" name="grade" options={GRADES} width="half" />`,
  },
  "combo-box": {
    when: "보기가 많아 이름이나 보조 글(사업자번호)로 걸러 하나를 선택할 때",
    avoid: "눈으로 찾을 만큼이면 Select · 여럿이면 MultiSelect",
    props: [
      { name: "options", of: "ComboBox", note: "옵션 목록" },
      { name: "value", of: "ComboBox", note: "선택한 값(제어됨)" },
      { name: "onChange", of: "ComboBox", note: "선택이 바뀔 때" },
      {
        name: "emptyText",
        of: "ComboBox",
        note: "맞는 옵션이 없을 때의 글",
      },
    ],
    code: `import { ComboBox } from "kriedombu-ui"

<ComboBox label="거래처" name="client" options={CLIENTS} onChange={setClient} />`,
  },
  "multi-select": {
    when: "보기 5개 이상이고 영역이 좁을 때 펼친 목록에서 여럿을 선택",
    avoid: "보기가 적으면 CheckboxGroup · 목록 필터는 FilterPick · FilterChips",
    props: [
      { name: "options", of: "MultiSelect", note: "옵션 목록" },
      { name: "value", of: "MultiSelect", note: "선택한 값 목록(제어됨)" },
      {
        name: "formatValue",
        of: "MultiSelect",
        note: "닫힌 필드에 보일 글(「3개 선택」)",
      },
    ],
    code: `import { MultiSelect } from "kriedombu-ui"

<MultiSelect label="취급 품목" name="kinds" options={KINDS} />`,
  },
  switch: {
    when: "누르는 즉시 적용되는 설정을 켜고 끌 때",
    avoid: "폼을 저장해야 적용되면 Checkbox · 여럿 중 하나는 SegmentedControl",
    props: [
      { name: "isSelected", of: "Switch", note: "켜짐(제어됨)" },
      { name: "onChange", of: "Switch", note: "켜고 끌 때 — 앱이 바로 저장" },
      { name: "isPending", of: "Switch", note: "저장 중 — 다시 눌러도 그대로" },
      { name: "description", of: "Switch", note: "아래 도움말" },
      {
        name: "aria-label",
        of: "Switch",
        note: "보이는 글 없이(표 셀 안 — 열 헤더가 뜻을 알림) 쓸 때의 이름 — 글(children)이 없으면 필수 · 「상품 A 노출」처럼 행까지 담음",
      },
    ],
    code: `import { Switch } from "kriedombu-ui"

<Switch isSelected={on} onChange={save} isPending={saving}>
  입고 알림 받기
</Switch>`,
  },
  "segmented-control": {
    when: "두셋에서 다섯 가지 짧은 값을 한 줄에서 선택 — 기간 · 언어 · 점수",
    avoid: "글이 길거나 5개 초과면 Select · 화면을 나누면 Tabs",
    props: [
      { name: "options", of: "SegmentedControl", note: "옵션 목록" },
      { name: "value", of: "SegmentedControl", note: "선택한 값(제어됨)" },
      { name: "fullWidth", of: "SegmentedControl", note: "같은 너비로 채움" },
      {
        name: "scale",
        of: "SegmentedControl",
        note: "score면 1-10 점수 세그먼트(좁으면 두 줄)",
      },
    ],
    code: `import { SegmentedControl } from "kriedombu-ui"

<SegmentedControl
  label="기간"
  options={[{ value: "w", label: "1주" }, { value: "m", label: "1개월" }]}
  value={period}
  onChange={setPeriod}
/>`,
  },
  filter: {
    when: "목록을 조건으로 좁힐 때 — 목록 위 툴바(어드민) · 왼쪽 패널 또는 드로어(웹)",
    avoid:
      "적용된 필터를 보이고 해제하면 FilterChips · 값 하나를 주소 칩으로는 StatusTabs",
    props: [
      { name: "sort", of: "FilterBar", note: "툴바 오른쪽 정렬 슬롯" },
      {
        name: "options",
        of: "FilterPick",
        note: "한 조건의 보기 — 버튼을 누르면 펼침",
      },
      {
        name: "groups",
        of: "FilterPanel",
        note: "왼쪽 패널의 조건 그룹",
      },
      {
        name: "count",
        of: "FilterDrawer",
        note: "적용된 조건 수 — 드로어 여는 버튼에 보임",
      },
      {
        name: "placement",
        of: "FilterDrawer",
        note: "right(기본) · left · bottom(bottom sheet) · auto(화면 768 아래 bottom sheet · 위 오른쪽 — 하나로). 왼쪽 필터 영역 옆이면 FilterToggle 안에 둠",
      },
    ],
    code: `import { FilterBar, FilterPick, SortMenu } from "kriedombu-ui"

<FilterBar label="주문 필터" sort={<SortMenu options={SORTS} />}>
  <FilterPick label="상태" options={STATES} value={state} onChange={setState} />
</FilterBar>`,
  },
  "filter-chips": {
    when: "목록 위에서 지금 적용된 필터를 하나씩 보이고 ×로 해제할 때",
    avoid: "조건을 선택하는 칩은 StatusTabs · FilterPick",
    props: [
      {
        name: "items",
        of: "FilterChips",
        note: "적용된 필터 — { key, label }",
      },
      { name: "onRemove", of: "FilterChips", note: "칩 하나를 해제할 때" },
      {
        name: "getRemoveHref",
        of: "FilterChips",
        note: "링크 스타일 — 그 조건만 뺀 주소",
      },
      { name: "total", of: "FilterChips", note: "결과 수(「24개」)" },
    ],
    code: `import { FilterChips } from "kriedombu-ui"

<FilterChips items={chips} total={24} onRemove={removeKeys} onClear={clearAll} />`,
  },
  "status-tabs": {
    when: "상태 · 분류처럼 주소를 바꾸는 하나 선택 — 목록 위 「전체 · 승인 대기 · 배송 중」",
    avoid: "화면 안 내용을 나누면 Tabs · 여러 조건은 FilterBar",
    props: [
      { name: "label", of: "StatusTabs", note: "그룹 이름" },
      {
        name: "items",
        of: "StatusTabs",
        note: "항목마다 { label, href, isCurrent?, count? }",
      },
      {
        name: "replace",
        of: "StatusTabs",
        note: "주소 기록을 바꿔 씀(뒤로 가기가 쌓이지 않음)",
      },
      {
        name: "wrap",
        of: "StatusTabs",
        note: "false면 한 줄 — 넘치면 제 안에서 가로 스크롤(높이가 정해진 바 · 좁은 헤더 행)",
      },
    ],
    code: `import { StatusTabs } from "kriedombu-ui"

<StatusTabs
  label="주문 상태"
  items={[
    { label: "전체", href: "?st=all", isCurrent: true },
    { label: "승인 대기", href: "?st=wait", count: 5 },
  ]}
/>`,
  },
}
