// 사용법 — 버튼(1-12) · 원문 docs/명세/10-버튼-선택.md
import type { Usage } from "../usage.ts"

export const BUTTON: Record<string, Usage> = {
  button: {
    when: "누르면 그 자리에서 일을 할 때 — 저장 · 담기 · 열기",
    avoid:
      "다른 화면으로 가면 ButtonLink · 아이콘만 있으면 IconButton · 켜고 끄면 ToggleButton",
    props: [
      {
        name: "variant",
        of: "Button",
        note: "모양 — primary(기본) · secondary · outline · ghost · danger · text",
      },
      {
        name: "size",
        of: "Button",
        note: "md(기본) · sm(섹션의 「수정」 · 표 안 처리) · xs(좁은 영역의 작은 버튼 그룹 — SplitPane 너비 버튼)",
      },
      {
        name: "isPending",
        of: "Button",
        note: "처리 중 — 흐리지 않고, 다시 눌러도 한 번만 나감",
      },
      {
        name: "spinnerPlacement",
        of: "Button",
        note: "처리 중 글을 보일 때 스피너의 위치 — start(글 앞) · end(글 뒤)",
      },
      { name: "onPress", of: "Button", note: "누를 때 할 일" },
    ],
    code: `import { Button } from "kriedombu-ui"

<Button isPending={saving} pendingLabel="저장 중" showPendingLabel spinnerPlacement="start" onPress={save}>
  저장
</Button>`,
  },
  "button-link": {
    when: "버튼 모양으로 다른 화면 · 새 탭 · 파일 받기로 갈 때",
    avoid: "그 자리에서 일을 하면 Button · 글 속 링크는 TextLink",
    props: [
      { name: "href", of: "ButtonLink", note: "갈 주소" },
      {
        name: "variant",
        of: "ButtonLink",
        note: "모양 — Button과 같음(text는 없음)",
      },
      {
        name: "target",
        of: "ButtonLink",
        note: "_blank면 새 탭(접근 가능한 이름에 「새 탭」이 붙음)",
      },
      { name: "download", of: "ButtonLink", note: "파일 받기 — 파일 이름" },
    ],
    code: `import { ButtonLink } from "kriedombu-ui"

<ButtonLink href="/orders/new" variant="secondary">
  주문서 작성
</ButtonLink>`,
  },
  "icon-button": {
    when: "영역이 좁고 아이콘이 잘 알려진 동작 — 수정 · 삭제 · 알림 · 닫기",
    avoid: "글이 들어갈 영역이 있으면 Button",
    props: [
      {
        name: "label",
        of: "IconButton",
        note: "읽는 이름(필수) — 화면에는 툴팁으로 보임",
      },
      { name: "icon", of: "IconButton", note: "아이콘 하나(16)" },
      { name: "tone", of: "IconButton", note: "danger면 위험색 아이콘" },
      { name: "onPress", of: "IconButton", note: "누를 때 할 일" },
    ],
    code: `import { Trash2 } from "lucide-react"
import { IconButton } from "kriedombu-ui"

<IconButton label="품목 삭제" icon={<Trash2 />} tone="danger" onPress={remove} />`,
  },
  "button-group": {
    when: "저장 · 취소처럼 함께 서는 버튼의 순서와 사이 — 폼 끝 · 섹션 헤더",
    avoid: "하나만 선택하면 SegmentedControl · 표 행의 여러 동작은 RowMenu",
    props: [
      {
        name: "align",
        of: "ButtonGroup",
        note: "end(기본 · 오른쪽) · start",
      },
      {
        name: "stackNarrow",
        of: "ButtonGroup",
        note: "좁은 너비에서 세로로 쌓음(기본 켬)",
      },
      {
        name: "isPending",
        of: "ButtonGroup",
        note: "처리 중 — 안의 버튼을 모두 잠금",
      },
    ],
    code: `import { Button, ButtonGroup } from "kriedombu-ui"

<ButtonGroup>
  <Button variant="outline" onPress={cancel}>취소</Button>
  <Button type="submit">저장</Button>
</ButtonGroup>`,
  },
  "toggle-button": {
    when: "굵게 · 기울임처럼 그 자리에서 켜고 끄는 도구",
    avoid:
      "설정 켜고 끄기는 Switch · 하나 선택은 SegmentedControl · 찜은 SaveToggle",
    props: [
      { name: "isSelected", of: "ToggleButton", note: "켜짐(제어됨)" },
      { name: "onChange", of: "ToggleButton", note: "켜고 끌 때" },
      {
        name: "isIconOnly",
        of: "ToggleButton",
        note: "아이콘만 — 아이콘은 children · label 필수",
      },
      {
        name: "label",
        of: "ToggleButton",
        note: "아이콘만일 때 접근 가능한 이름",
      },
    ],
    code: `import { Bold } from "lucide-react"
import { ToggleButton } from "kriedombu-ui"

<ToggleButton isIconOnly label="굵게" isSelected={bold} onChange={setBold}>
  <Bold />
</ToggleButton>`,
  },
  "save-toggle": {
    when: "상세와 카드에서 이 상품을 찜하거나 찜을 풀 때",
    avoid: "일반 켜고 끄기는 ToggleButton",
    props: [
      { name: "isSelected", of: "SaveToggle", note: "찜함(제어됨)" },
      { name: "onChange", of: "SaveToggle", note: "누를 때 — 앱이 저장" },
      {
        name: "itemLabel",
        of: "SaveToggle",
        note: "상품 이름 — 읽는 이름에 붙음",
      },
      {
        name: "isGuest",
        of: "SaveToggle",
        note: "로그인 전 — 누르면 안내(guestNotice)",
      },
      { name: "isPending", of: "SaveToggle", note: "저장 중" },
    ],
    code: `import { SaveToggle } from "kriedombu-ui"

<SaveToggle itemLabel="준마이 긴조 720ml" isSelected={saved} onChange={toggleSave} />`,
  },
  "copy-button": {
    when: "글 하나를 클립보드에 넣을 때 — 계좌 번호 · 송장 번호 · 주소",
    avoid: "파일 받기는 ButtonLink(download)",
    props: [
      { name: "value", of: "CopyButton", note: "넣을 글" },
      { name: "label", of: "CopyButton", note: "버튼 글(기본 「복사」)" },
      {
        name: "copiedLabel",
        of: "CopyButton",
        note: "넣은 뒤 잠깐 보이는 글(너비는 그대로)",
      },
      { name: "onCopied", of: "CopyButton", note: "넣은 뒤 할 일" },
    ],
    code: `import { CopyButton } from "kriedombu-ui"

<CopyButton value="110-123-456789" accessibleLabel="계좌 번호 복사" />`,
  },
  "print-button": {
    when: "견적서 · 주문서의 인쇄용 보기에서 브라우저 인쇄 다이얼로그를 열 때",
    avoid: "파일로 받기는 ButtonLink(download)",
    props: [
      { name: "label", of: "PrintButton", note: "버튼 글(기본 「인쇄」)" },
      {
        name: "onPress",
        of: "PrintButton",
        note: "인쇄 다이얼로그 대신 할 일(기본은 window.print)",
      },
    ],
    propsNote: "속성이 둘뿐 — 인쇄 모양은 앱의 인쇄 CSS가 정함",
    code: `import { PrintButton } from "kriedombu-ui"

<PrintButton />`,
  },
  "back-button": {
    when: "상위 화면으로 — 웹 헤더의 상위 링크(페이지 템플릿 header.parentLink가 그림) · 문서 템플릿 앱 바 · 오류 알림 안 되돌아가기 · 다시 시도 — 실패한 일을 한 번 더 · 화면 새로고침(ReloadButton) — 다시 해도 소용없는 실패(모르는 거절 · 예상 밖 응답)에 지금 주소의 문서를 다시 엶",
    avoid:
      "현재 위치가 있는 셸(AdminFrame)의 헤더 뒤로는 두지 않음(상단 바 Breadcrumb · SetCrumb parentHref) · 실행 취소는 UndoList · 화면 새로고침을 지금 주소 링크(<a href> · TextLink)로 그리지 않음 — 동작이라 ReloadButton(명령 결과는 reload: true) · 서버 화면만 다시 받을 때는 useListQuery refresh",
    props: [
      { name: "href", of: "BackButton", note: "돌아갈 주소(목록 쿼리 그대로)" },
      {
        name: "fallbackHref",
        of: "BackButton",
        note: "앞 화면이 없을 때(바로 들어온 때) 갈 곳",
      },
      {
        name: "iconOnly",
        of: "BackButton",
        note: "글을 숨기고 왼쪽 화살표만 — 앱 바 맨 앞(DocumentPage · 이름은 툴팁 · 화면 읽기)",
      },
      { name: "onRetry", of: "RetryButton", note: "다시 할 일" },
      {
        name: "iconPlacement",
        of: "RetryButton",
        note: "도는 화살표의 위치 — start(글 앞 · 기본) · end(글 뒤)",
      },
    ],
    code: `import { BackButton, ReloadButton, RetryButton } from "kriedombu-ui"

<BackButton fallbackHref="/orders" />
<RetryButton onRetry={reload} size="sm" iconPlacement="start" />
<ReloadButton size="sm" />`,
  },
  "back-to-top": {
    when: "긴 목록이 있는 화면에서 맨 위로 — 화면 템플릿에 한 번",
    avoid: "페이지 안의 특정 위치로 가면 AnchorNav",
    props: [
      {
        name: "mainId",
        of: "BackToTop",
        note: "본문 id — 누르면 포커스가 여기로",
      },
      {
        name: "offset",
        of: "BackToTop",
        note: "얼마나 내려와야 보이나",
      },
      { name: "label", of: "BackToTop", note: "버튼 글(기본 「맨 위로」)" },
    ],
    code: `import { BackToTop } from "kriedombu-ui"

<BackToTop mainId="main" />`,
  },
  "theme-toggle": {
    when: "라이트 · 다크(와 시스템)를 바꿀 때 — 헤더 오른쪽 · 계정 메뉴",
    avoid: "언어 변경은 SegmentedControl",
    props: [
      {
        name: "mode",
        of: "ThemeToggle",
        note: "지금 모드 — useTheme의 값",
      },
      { name: "onModeChange", of: "ThemeToggle", note: "바뀔 때(저장은 훅)" },
      {
        name: "modes",
        of: "ThemeMenu",
        note: "메뉴에 둘 모드 — 시스템 · 라이트 · 다크",
      },
    ],
    code: `import { ThemeToggle, useTheme } from "kriedombu-ui"

const { mode, setMode } = useTheme()
<ThemeToggle mode={mode} onModeChange={setMode} />`,
  },
  "busy-mark": {
    when: "일이 도는 것을 바로 옆 짧은 안내에 보일 때(버튼 안은 자동)",
    avoid:
      "화면 · 목록 전체는 Skeleton · 오래 걸리는 일은 BusyNote · 값이 있는 진행은 ProgressBar",
    props: [
      {
        name: "label",
        of: "BusyMark",
        note: "접근 가능한 이름(「불러오는 중」)",
      },
      {
        name: "isVisible",
        of: "BusyMark",
        note: "보일 때만 렌더 — 영역은 지킴",
      },
    ],
    propsNote: "속성이 둘뿐 — 버튼 안은 Button isPending이 표시",
    code: `import { BusyMark } from "kriedombu-ui"

<BusyMark label="불러오는 중" isVisible={loading} />`,
  },
}
