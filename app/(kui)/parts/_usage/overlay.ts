// 사용법 — 다이얼로그와 시트(56-63) · 원문 docs/명세/50-창-알림-상태.md
import type { Usage } from "../usage.ts"

export const OVERLAY: Record<string, Usage> = {
  "confirm-dialog": {
    when: "되돌릴 수 없거나 크게 바꾸는 일 전에 물을 때 — 삭제 · 취소 · 입금 확인",
    avoid:
      "복원할 수 있으면 묻지 않음(UndoList · 토스트) · 입력 칸이 있으면 FormDialog",
    props: [
      { name: "trigger", of: "ConfirmDialog", note: "다이얼로그를 여는 버튼" },
      {
        name: "title",
        of: "ConfirmDialog",
        note: "묻는 글 — 「…하시겠습니까?」",
      },
      { name: "action", of: "ConfirmDialog", note: "확인 버튼 글(「삭제」)" },
      {
        name: "tone",
        of: "ConfirmDialog",
        note: "danger면 확인 버튼이 위험색",
      },
      {
        name: "onConfirm",
        of: "ConfirmDialog",
        note: "확인할 때 — 끝날 때까지 버튼이 잠김(닫는 길은 버튼뿐). 지금 확인할 수 없으면 isConfirmDisabled + disabledReason(확인 버튼 아래 보이는 이유 — 버튼은 흐린 채 포커스를 받음)",
      },
    ],
    code: `import { Button, ConfirmDialog } from "kriedombu-ui"

<ConfirmDialog
  trigger={<Button variant="danger">주문 취소</Button>}
  title="주문을 취소하시겠습니까?"
  action="취소"
  tone="danger"
  onConfirm={cancelOrder}
/>`,
  },
  "form-dialog": {
    when: "다이얼로그 안에서 필드 몇 개를 고치거나(form) 짧은 안내를 읽게 할 때(info)",
    avoid:
      "필드가 많으면 페이지 · EditableSection · 확인만 하면 ConfirmDialog · cancel에 「닫기」를 쓰지 않음 — 보내지 않고 닫는 것은 「취소」(Carbon Modal · ×의 이름은 「{제목} 닫기」)",
    props: [
      { name: "trigger", of: "FormDialog", note: "다이얼로그를 여는 버튼" },
      {
        name: "kind",
        of: "FormDialog",
        note: "form(기본) · info(읽기만). 그림 · 움직이는 예시를 보이는 안내는 size wide(800 — 좁은 화면은 화면 너비까지)",
      },
      {
        name: "onSubmit",
        of: "FormDialog",
        note: "저장할 때 — 오류면 다이얼로그가 남음",
      },
      { name: "footer", of: "FormDialog", note: "끝 버튼 그룹을 바꿀 때" },
      {
        name: "error",
        of: "FormDialog",
        note: "거절 이유({ title · detail · action }) — 본문 끝 위험 얼럿. 실패했는데 없으면 오류 필드로 포커스, 오류 필드도 없으면 기본 실패 글",
      },
    ],
    code: `import { Button, Field, FormDialog } from "kriedombu-ui"

<FormDialog trigger={<Button variant="outline">담당자 수정</Button>} title="담당자 정보" onSubmit={save}>
  <Field label="이름" name="name" />
</FormDialog>`,
  },
  drawer: {
    when: "좁은 너비에서 화면 옆이나 위에서 나오는 패널 — 필터 · 메뉴 · 헤더 검색(위)",
    avoid:
      "넓은 너비는 사이드 패널 · 짧은 선택은 Menu · 아래에서 올리면 BottomSheet",
    props: [
      { name: "trigger", of: "Drawer", note: "여는 버튼" },
      {
        name: "placement",
        of: "Drawer",
        note: "left(기본) · right · top(헤더에서 내려오는 검색 — 너비 100%)",
      },
      { name: "footer", of: "Drawer", note: "아래 버튼 그룹(「결과 보기」)" },
      {
        name: "size",
        of: "Drawer",
        note: "menu 288 · panel 320-384(기본) · wide 640(표 · 긴 상세). 좁은 화면은 85%",
      },
      {
        name: "closeOnLink",
        of: "Drawer",
        note: "안의 링크를 누르면 닫힘(메뉴 드로어)",
      },
    ],
    code: `import { Search } from "lucide-react"
import { Button, Drawer, IconButton, SearchField } from "kriedombu-ui"

<Drawer trigger={<Button variant="outline">필터</Button>} title="필터" placement="right">
  {filters}
</Drawer>

<Drawer trigger={<IconButton label="검색 열기" icon={<Search />} />} title="사이트 검색" placement="top">
  <SearchField label="사이트 검색" action="/search" autoFocus />
</Drawer>`,
  },
  "bottom-sheet": {
    when: "휴대폰에서 아래에서 올라오는 패널 — 필터 · 선택 여러 개. 태블릿처럼 넓은 화면에서는 640까지 · 가운데",
    avoid:
      "넓은 너비는 Menu · Drawer · 확인은 ConfirmDialog(시트로 바뀌지 않음) · 도면 · 지도 위 제어 카드는 Popover(isNonModal) — 시트는 모달이라 배경의 대상을 바로 누를 수 없음",
    props: [
      { name: "trigger", of: "BottomSheet", note: "여는 버튼" },
      { name: "title", of: "BottomSheet", note: "패널 제목" },
      { name: "footer", of: "BottomSheet", note: "아래 버튼 그룹" },
      { name: "hasHandle", of: "BottomSheet", note: "위 손잡이 줄" },
    ],
    code: `import { BottomSheet, Button } from "kriedombu-ui"

<BottomSheet trigger={<Button variant="outline">정렬</Button>} title="정렬">
  {sorts}
</BottomSheet>`,
  },
  "sticky-bar": {
    when: "화면 아래에 붙어 합계와 주요 액션을 늘 보일 때 — 여러 개 담기 · 바뀐 것 저장",
    avoid: "필드 몇 개인 폼의 저장은 ButtonGroup",
    props: [
      { name: "summaryLabel", of: "StickyBar", note: "합계 이름(「합계」)" },
      { name: "summaryValue", of: "StickyBar", note: "합계 값" },
      {
        name: "detail",
        of: "StickyBar",
        note: "펼치면 보이는 품목 줄(StickyBarItem)",
      },
      { name: "onClear", of: "StickyBar", note: "모두 비울 때" },
      { name: "position", of: "StickyBar", note: "붙는 위치 — 화면 · 섹션" },
    ],
    code: `import { Button, StickyBar } from "kriedombu-ui"

<StickyBar summaryLabel="합계" summaryValue="128,000원">
  <Button>장바구니에 담기</Button>
</StickyBar>`,
  },
  "leave-guard": {
    when: "입력한 것이 있는 화면을 떠날 때 물을 때 — 폼이 있는 화면",
    avoid: "초안을 저장하는 화면 · 바뀐 것이 없을 때는 묻지 않음",
    props: [
      {
        name: "navigate",
        of: "LeaveGuard",
        note: "떠나기로 했을 때 옮기는 법 — NextRouter 안이면 주지 않음. 다이얼로그는 앱 루트 레이아웃에 한 번(없으면 다이얼로그가 뜨지 않음)",
      },
      {
        name: "done",
        of: "useLeaveGuard",
        note: "저장한 뒤 묻지 않고 옮김",
      },
      { name: "clear", of: "useLeaveGuard", note: "바뀐 것 없음으로" },
    ],
    code: `import { LeaveGuard, useLeaveGuard } from "kriedombu-ui"

// 앱 루트 레이아웃에 한 번 — 없으면 useLeaveGuard만으로는 다이얼로그가 뜨지 않습니다(docs/getting-started.md 5절)
<LeaveGuard />

// 폼마다
const guard = useLeaveGuard({ formRef, fields: ["name", "phone"] })`,
  },
  menu: {
    when: "Menu — 동작과 링크 목록(계정 · 행 메뉴) · Popover — 짧은 설명(배송비 기준) · 도면 · 지도 위 대상 하나의 제어 카드(상태 · 버튼 몇 개 · 접힌 칸 — isNonModal)",
    avoid:
      "값 선택은 Select · 긴 안내는 FormDialog(info) · 제어 카드를 모달로 열지 않음(다른 대상을 두 번 눌러야 함)",
    props: [
      { name: "trigger", of: "Menu", note: "여는 버튼" },
      {
        name: "sections",
        of: "Menu",
        note: "그룹 목록 — { id, items: [{ id, label, href? }] }",
      },
      { name: "onAction", of: "Menu", note: "항목을 누를 때(id)" },
      { name: "title", of: "Popover", note: "설명 제목" },
      {
        name: "isNonModal",
        of: "Popover",
        note: "비모달 — 열린 채 다른 대상을 한 번에 누름 · 바깥 빈 곳 · Esc · 스크롤로 닫힘 · 맨 위 층(data-react-aria-top-layer — 알림 · 앱이 띄운 층) 안 누름과 위에 연 목록 · 모달은 닫지 않음(기본 false)",
      },
    ],
    code: `import { Button, Menu } from "kriedombu-ui"

<Menu
  trigger={<Button variant="ghost">계정</Button>}
  label="계정 메뉴"
  sections={[{ id: "me", items: [{ id: "logout", label: "로그아웃" }] }]}
  onAction={run}
/>`,
  },
  tooltip: {
    when: "짧은 설명이나 잘린 글의 전체 — 아이콘 버튼 이름 · 접힌 메뉴",
    avoid: "꼭 읽어야 하는 글은 도움말 글로 · 눌리는 것이 든 설명은 Popover",
    props: [
      { name: "content", of: "Tooltip", note: "보일 글" },
      {
        name: "placement",
        of: "Tooltip",
        note: "위치 — top(기본) · bottom 등",
      },
      {
        name: "describes",
        of: "Tooltip",
        note: "켜면 이름이 아니라 설명으로 읽힘",
      },
      { name: "delay", of: "Tooltip", note: "올린 뒤 나오기까지" },
    ],
    code: `import { Button, Tooltip } from "kriedombu-ui"

<Tooltip content="이번 달에 남은 주문 한도입니다.">
  <Button variant="outline">주문 한도</Button>
</Tooltip>`,
  },
}
