// 사용법 — 알림과 상태(64-74 · 116) · 원문 docs/명세/50-창-알림-상태.md
import type { Usage } from "../usage.ts"

export const STATUS: Record<string, Usage> = {
  toast: {
    when: "방금 한 일의 결과를 잠깐 알릴 때 — 저장 · 담기 · 내려받기 시작 · 연결 끊김",
    avoid:
      "결정이 필요하거나 계속 보여야 하면 Alert · CommandResult · 실행 취소는 UndoList",
    props: [
      {
        name: "placement",
        of: "Toaster",
        note: "뜨는 위치 — 앱에 한 번 둔 Toaster에서",
      },
      { name: "look", of: "Toaster", note: "card(기본) · pill" },
      { name: "maxVisible", of: "Toaster", note: "한 번에 보일 수" },
    ],
    code: `import { Toaster, notify } from "kriedombu-ui"

<Toaster />
notify.success("장바구니에 담았습니다")`,
  },
  alert: {
    when: "화면 안에 남는 얼럿 — 폼 거절 · 상태 안내 · 행마다 이유가 있는 거절",
    avoid:
      "잠깐 알림은 Toast · 필드 하나의 오류는 그 필드 · 폼 오류 모음은 ErrorSummary · 명령 결과는 CommandResult",
    props: [
      {
        name: "tone",
        of: "Alert",
        note: "info · success · warning · danger — 아이콘 + 글",
      },
      { name: "title", of: "Alert", note: "한 줄 요지" },
      { name: "description", of: "Alert", note: "설명" },
      {
        name: "live",
        of: "Alert",
        note: "나타날 때 읽힘(status · alert)",
      },
    ],
    code: `import { Alert } from "kriedombu-ui"

<Alert tone="warning" title="재고가 부족한 품목이 있습니다" description="수량을 줄이거나 삭제해 주세요." />`,
  },
  "error-summary": {
    when: "제출했는데 틀린 필드가 여럿일 때 맨 위에 모아 보이고 그 필드로 보낼 때",
    avoid:
      "필드 한둘은 첫 오류 필드에 포커스(focusFirstError) · 서버 거절은 Alert",
    props: [
      {
        name: "items",
        of: "ErrorSummary",
        note: "틀린 필드 목록 — 이름과 필드 id",
      },
      { name: "title", of: "ErrorSummary", note: "요약 제목" },
      {
        name: "onGo",
        of: "ErrorSummary",
        note: "항목을 클릭할 때(기본은 그 필드로)",
      },
    ],
    code: `import { ErrorSummary } from "kriedombu-ui"

<ErrorSummary ref={summaryRef} items={errors} />`,
  },
  "command-result": {
    when: "명령의 결과를 목록 위 같은 위치에 남길 때(명령한 행이 사라질 수 있음)",
    avoid: "잠깐 알림은 Toast",
    props: [
      {
        name: "initial",
        of: "CommandResultProvider",
        note: "처음 보일 결과(주소로 넘어온 결과)",
      },
      {
        name: "id",
        of: "CommandResultSlot",
        note: "영역 이름 — 영역이 둘일 때",
      },
      {
        name: "children",
        of: "CommandResultProvider",
        note: "결과를 보일 목록 — 영역과 명령 버튼을 함께 래퍼",
      },
    ],
    code: `import { CommandResultProvider, CommandResultSlot, useCommandResult } from "kriedombu-ui"

<CommandResultProvider>
  <CommandResultSlot />
  {list}
</CommandResultProvider>
const show = useCommandResult()
show({ kind: "success", title: "반품을 요청했습니다" })
// 다시 해도 소용없는 실패 — 시스템이 「화면 새로고침」 버튼을 그림 · retry와 함께 두지 않음
show({ kind: "error", title: "신청할 수 없습니다", reload: true })`,
  },
  "empty-state": {
    when: "없을 때 무엇이 없고 무엇을 하면 되는지 — 처음 · 조건에 맞는 것 없음 · 로그인 필요",
    avoid: "조회 실패는 ErrorState",
    props: [
      { name: "title", of: "EmptyState", note: "무엇이 없나" },
      { name: "description", of: "EmptyState", note: "무엇을 하면 되나" },
      { name: "actions", of: "EmptyState", note: "갈 길 버튼" },
      {
        name: "variant",
        of: "EmptyState",
        note: "box(기본 · 점선 상자) · card(Panel과 같은 서피스 · 여백 — 패널이 늘어선 페이지에서 페이지 전체가 빈 칸) · line(점선 · 여백 없이 한 문장 — 표 · 패널 안). 다른 서피스 안에서 box · card는 스스로 평평",
      },
    ],
    code: `import { ButtonLink, EmptyState } from "kriedombu-ui"

<EmptyState
  title="주문 내역이 없습니다"
  actions={<ButtonLink href="/products">상품 보기</ButtonLink>}
/>`,
  },
  "error-state": {
    when: "조회 실패 · 없는 화면 · 권한 없음을 알리고 길을 줄 때 — 화면 전체 · 카드 안",
    avoid: "폼 거절은 Alert · 빈 목록은 EmptyState",
    props: [
      {
        name: "variant",
        of: "ErrorState",
        note: "page(화면 전체) · block(카드 안 — 점선 · 바탕은 놓인 서피스) · card(Panel과 같은 서피스 — 패널이 늘어선 페이지에서 패널 한 칸 자리)",
      },
      { name: "code", of: "ErrorState", note: "404 · 403 · 500 — 글이 정해짐" },
      { name: "onRetry", of: "ErrorState", note: "다시 시도 버튼을 붙임" },
      {
        name: "retryIconPlacement",
        of: "ErrorState",
        note: "다시 시도 화살표의 위치 — start · end",
      },
    ],
    code: `import { ErrorState } from "kriedombu-ui"

<ErrorState variant="block" onRetry={reload} />`,
  },
  "status-badge": {
    when: "StatusBadge — 상태를 아이콘 + 글로 · Tag — 상태가 아닌 짧은 말(분류 · 날짜)",
    avoid:
      "누르는 것은 StatusTabs · FilterChips · 수는 CountBadge · 멀리서 읽는 상태 밴드(사이니지)는 Alert이 아니라 StatusBadge xl — Alert은 알림 종류를 앞에 읽으므로 상태 이름 표시에 쓰지 않음",
    props: [
      {
        name: "tone",
        of: "StatusBadge",
        note: "neutral · info · success · warning · danger",
      },
      {
        name: "icon",
        of: "StatusBadge",
        note: "아이콘을 바꿈 · null이면 없음",
      },
      {
        name: "size",
        of: "StatusBadge",
        note: "md(기본) · lg(본문 글 크기) · xl(멀리서 읽는 상태 밴드 — 글 28 굵게)",
      },
      { name: "children", of: "Tag", note: "짧은 말" },
    ],
    code: `import { StatusBadge, Tag } from "kriedombu-ui"

<StatusBadge tone="success">배송 완료</StatusBadge>
<Tag>정기 주문</Tag>`,
  },
  "count-badge": {
    when: "개수를 숫자로 — 헤더 아이콘에 겹침 · 메뉴 항목 끝 · 필터 버튼",
    avoid: "상태는 StatusBadge · 0은 그리지 않음",
    props: [
      { name: "count", of: "CountBadge", note: "수(0이면 렌더하지 않음)" },
      { name: "max", of: "CountBadge", note: "넘으면 「99+」" },
      {
        name: "placement",
        of: "CountBadge",
        note: "inline(글 옆) · overlap(아이콘에 겹침)",
      },
    ],
    code: `import { CountBadge } from "kriedombu-ui"

<CountBadge count={3} />`,
  },
  mark: {
    when: "Mark — 되고 안 됨을 아이콘 + 글로(권한 표) · DueText — 기한까지 남은 때",
    avoid: "여러 상태는 StatusBadge",
    props: [
      { name: "isOn", of: "Mark", note: "됨 · 안 됨" },
      { name: "text", of: "DueText", note: "남은 때 글(「3일 남음」)" },
      {
        name: "tone",
        of: "DueText",
        note: "later · today · over — 오늘 · 지남은 강조",
      },
    ],
    code: `import { DueText, Mark } from "kriedombu-ui"

<Mark isOn>주문 승인</Mark>
<DueText text="입금 기한 오늘" tone="today" />`,
  },
  skeleton: {
    when: "위치가 정해진 것을 기다리는 동안 그 영역을 보일 때 — 목록 · 카드 · 상세의 첫 렌더",
    avoid:
      "버튼 처리 중은 Button isPending · 화면 이동은 NavProgress · 높이를 정하지 않은 칸에 height 없는 네모를 두지 않음(높이 0)",
    props: [
      { name: "shape", of: "Skeleton", note: "line · box · circle" },
      { name: "lines", of: "Skeleton", note: "글 줄 수" },
      { name: "width", of: "Skeleton", note: "너비" },
      {
        name: "height",
        of: "Skeleton",
        note: "네모(box)의 높이 — 네모는 감싼 칸의 높이를 채우므로 높이를 정하지 않은 칸이면 height(줄 · 원은 무시)",
      },
      {
        name: "label",
        of: "SkeletonGroup",
        note: "그룹의 접근 가능한 이름(「불러오는 중」)",
      },
    ],
    code: `import { Skeleton, SkeletonGroup } from "kriedombu-ui"

<SkeletonGroup label="주문 목록을 불러오는 중">
  <Skeleton shape="line" lines={3} />
</SkeletonGroup>`,
  },
  meter: {
    when: "정해진 한도 가운데 지금 양 — 주문 한도 · 정원",
    avoid: "일의 진행은 ProgressBar · 점수 선택은 SegmentedControl",
    props: [
      { name: "value", of: "Meter", note: "지금 양" },
      { name: "maxValue", of: "Meter", note: "한도" },
      {
        name: "valueLabel",
        of: "Meter",
        note: "보일 값 텍스트(「70만 / 100만원」)",
      },
      {
        name: "tone",
        of: "Meter",
        note: "default · warning · danger — 한도에 가까우면 주의 색",
      },
      {
        name: "layout",
        of: "Meter",
        note: 'stack(기본 — 이름 · 값 줄 아래 바) · inline(한 줄 — 이름 왼쪽 · 바 · 값 오른쪽 · 세로 가운데). 표 셀 안은 size="sm"(바 4)과 함께 — 행 높이를 늘리지 않음',
      },
    ],
    code: `import { Meter } from "kriedombu-ui"

<Meter label="이번 달 주문 한도" value={70} maxValue={100} valueLabel="70만 / 100만원" />`,
  },
  progress: {
    when: "NavProgress — 화면을 옮기는 동안 · ProgressBar — 진행률 · BusyNote — 오래 걸리는 일의 진행 글",
    avoid: "버튼 처리 중은 Button isPending · 첫 렌더는 Skeleton",
    props: [
      {
        name: "value",
        of: "ProgressBar",
        note: "진행 값(없으면 정해지지 않은 진행)",
      },
      { name: "label", of: "ProgressBar", note: "읽는 이름" },
      {
        name: "currentKey",
        of: "NavProgress",
        note: "지금 주소 — 바뀌면 다 옮긴 것으로 봄. 진행 바는 루트 레이아웃에 한 번(클라이언트 컴포넌트 — 없으면 useNavBusy가 보이지 않음)",
      },
      { name: "onAbort", of: "BusyNote", note: "중단 버튼을 붙임" },
    ],
    code: `import { ProgressBar } from "kriedombu-ui"

<ProgressBar label="파일 업로드" value={40} />`,
  },
}
