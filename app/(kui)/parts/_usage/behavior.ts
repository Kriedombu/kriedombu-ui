// 사용법 — 화면 없는 동작(100-108) · 파일r · 원문 docs/명세/70-화면-템플릿-동작.md
// 화면이 없는 동작(100-108 · 114 — 114는 _usage/layout.ts)의 「사용할 때」는 쉬운 한 줄(D4 지시 — 사장님 · 디자이너도 읽음)
// 101 · 103 · 104 · 105는 앱 공용 진입점(kriedombu-ui/app · kriedombu-ui/app/next) — 코드 예도 그 진입점에서 import한다(check:usage)
import type { Usage } from "../usage.ts"

export const BEHAVIOR: Record<string, Usage> = {
  "aria-router": {
    when: "링크를 누를 때 페이지 전체를 다시 읽지 않음",
    avoid:
      "링크마다 따로 잇지 않음 — 루트 레이아웃에 한 번(Next 앱은 NextRouter)",
    props: [
      {
        name: "navigate",
        of: "AriaRouter",
        note: "앱의 이동 함수(Next가 아닌 앱)",
      },
      {
        name: "locale",
        of: "NextRouter",
        note: "글 · 날짜 형식의 말(기본 ko-KR)",
      },
      {
        name: "timeZone",
        of: "NextRouter",
        note: "날짜의 시간대(기본 Asia/Seoul)",
      },
      { name: "href", of: "AppLink", note: "안쪽 글 링크 — 앱의 이동으로" },
    ],
    code: `import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"

<NextRouter>
  {children}
  <RouteAnnouncer />
</NextRouter>`,
  },
  "list-query": {
    when: "검색 조건을 주소에 남김(앱 공용)",
    avoid:
      "디자인 시스템 진입점(kriedombu-ui)에는 없음 — kriedombu-ui/app · kriedombu-ui/app/next에서 import · 정적으로 미리 그리는 경로에서 Suspense 경계 밖(next build 실패 — 호출하는 컴포넌트를 Suspense 안에)",
    props: [
      {
        name: "history",
        of: "useListQuery",
        note: "주소 기록 — replace(기본) · push",
      },
      { name: "set", of: "useListQuery", note: "조건을 바꿔 주소로 옮김" },
      {
        name: "hrefWith",
        of: "useListQuery",
        note: "조건을 바꾼 주소(링크용)",
      },
      {
        name: "debounceMs",
        of: "useSearchText",
        note: "적는 대로 검색할 때 기다리는 시간",
      },
    ],
    lang: "ts",
    code: `import { useListQuery } from "kriedombu-ui/app/next"

const { params, set } = useListQuery()
set({ status: "wait" })`,
  },
  refocus: {
    when: "다이얼로그를 닫으면 원래 누르던 버튼으로 돌아감",
    avoid: "다이얼로그 · 메뉴 컴포넌트는 이미 함 — 앱이 직접 연 패널에만 호출",
    props: [
      {
        name: "opener",
        of: "refocusAfterOverlay",
        note: "다이얼로그를 연 버튼",
      },
      {
        name: "overlay",
        of: "refocusAfterOverlay",
        note: "닫힌 다이얼로그(포커스가 안에 있었나 봄)",
      },
      {
        name: "fn",
        of: "afterMenusClose",
        note: "메뉴가 다 닫힌 뒤 할 일(다이얼로그 열기)",
      },
    ],
    lang: "ts",
    code: `import { afterMenusClose, refocusAfterOverlay } from "kriedombu-ui"

afterMenusClose(() => setOpen(true))
refocusAfterOverlay(openerRef.current)`,
  },
  "back-forward-refresh": {
    when: "뒤로 가기 때 데이터를 새로 받음(앱 공용)",
    avoid:
      "관리자 셸에는 두지 않음(필요한 앱만) · 디자인 시스템 진입점에는 없음",
    props: [],
    propsNote: "속성 없음 — 레이아웃에 한 번 두면 됨",
    code: `import { BackForwardRefresh } from "kriedombu-ui/app/next"

<BackForwardRefresh />`,
  },
  "attempt-key": {
    when: "두 번 눌러도 한 번만 처리(앱 공용)",
    avoid:
      "저장 폼 전체 흐름은 useSave가 안에서 씀 · 디자인 시스템 진입점에는 없음",
    props: [
      {
        name: "keyFor",
        of: "useAttemptKey",
        note: "보낼 내용(글) → 멱등성 키 — 같은 내용이면 같은 키",
      },
      {
        name: "settle",
        of: "useAttemptKey",
        note: "결과가 정해지면 — 다음 시도는 새 키",
      },
      {
        name: "createKey",
        of: "useAttemptKey",
        note: "키를 만드는 법(기본 무작위)",
      },
    ],
    lang: "ts",
    code: `import { useAttemptKey } from "kriedombu-ui/app"

const attempt = useAttemptKey()
const key = attempt.keyFor(JSON.stringify(body))`,
  },
  "save-form": {
    when: "저장 폼 공통 처리(앱 공용) — 하이드레이션 전 제출 막기 · 읽기 · 검사 · 보내기 · 결과",
    avoid: "디자인 시스템 진입점에는 없음 — kriedombu-ui/app에서 import",
    props: [
      {
        name: "send",
        of: "useSave",
        note: "보내는 함수 — (본문, 멱등성 키) → 결과",
      },
      { name: "doneMessage", of: "useSave", note: "저장 뒤 알림 글" },
      {
        name: "focus",
        of: "useSave",
        note: "오류 때 포커스 — field(첫 필드) · summary(요약)",
      },
      { name: "form", of: "fieldsOf", note: "폼 → 이름으로 값을 읽는 함수" },
    ],
    lang: "ts",
    code: `import { fieldsOf, useSave } from "kriedombu-ui/app"

const save = useSave({ send, doneMessage: "저장했습니다", failed })
save.run(formRef.current, () => ({ name: fieldsOf(formRef.current!)("name") }))`,
  },
  "theme-mode": {
    when: "다크 모드에서 열 때 흰 화면 번쩍임을 막음",
    avoid: "화면의 모드 버튼은 ThemeToggle · ThemeMenu(이 훅의 값을 씀)",
    props: [
      {
        name: "config",
        of: "ThemeScript",
        note: "storageKey · 모드별 색 — head에 한 번",
      },
      {
        name: "mode",
        of: "useTheme",
        note: "고른 모드 — system · light · dark",
      },
      { name: "setMode", of: "useTheme", note: "모드를 바꿔 저장" },
      {
        name: "config",
        of: "ThemeConfigProvider",
        note: "ThemeScript와 같은 설정 — 모드 버튼이 같은 storageKey를 쓰고 다른 탭 · 기기 모드를 맞춤",
      },
    ],
    code: `import { ThemeConfigProvider, ThemeScript } from "kriedombu-ui"

<head>
  <ThemeScript config={THEME_CONFIG} />
</head>
<body>
  <ThemeConfigProvider config={THEME_CONFIG}>{children}</ThemeConfigProvider>
</body>`,
  },
  "reduced-motion": {
    when: "폰의 『동작 줄이기』를 지키고, 페이지를 옮기면 맨 위에서 시작",
    avoid: "컴포넌트는 이미 지킴 — 앱이 직접 움직이는 곳에만 훅을 호출",
    props: [],
    propsNote:
      "속성 없음 — useReducedMotion은 참 · 거짓 하나를 돌려주고, ScrollTop은 레이아웃에 한 번",
    code: `import { useReducedMotion } from "kriedombu-ui"
import { ScrollTop } from "kriedombu-ui/next"

const reduce = useReducedMotion()
<ScrollTop />`,
  },
  "focus-ring": {
    when: "키보드로 움직일 때 지금 어디인지 테두리로 보임",
    avoid:
      "컴포넌트마다 포커스 링을 따로 그리지 않음 — 패키지 CSS가 한 방식으로",
    props: [
      {
        name: "--kui-header-h",
        of: "토큰",
        note: "sticky 헤더 높이 — 포커스 · 앵커가 그 아래로",
      },
      {
        name: "--kui-float-h",
        of: "토큰",
        note: "하단 바 높이 — 포커스가 그 위로",
      },
      {
        name: "--kui-bottom-h",
        of: "토큰",
        note: "화면 아래 고정 바의 쉬는 높이 합 — 포커스 여백 · 화면 높이 · 문서 끝 여백",
      },
      {
        name: "--kui-focus-offset",
        of: "토큰",
        note: "포커스 링과 칸 사이(기본 2 · 입력 칸 -1)",
      },
    ],
    lang: "ts",
    code: `/* 패키지 CSS를 import하면 포커스 링 · 앵커 여백이 걸립니다 */
import "kriedombu-ui/styles.css"`,
  },
  "file-value": {
    when: "정보 목록(DetailList)의 값 위치에 파일 하나(여러 파일은 반복)",
    avoid: "파일을 고르는 필드는 FileField",
    props: [
      { name: "name", of: "FileValue", note: "파일 이름" },
      { name: "size", of: "FileValue", note: "크기 글" },
      { name: "isLocked", of: "FileValue", note: "잠김(받을 수 없음) 표시" },
      { name: "actions", of: "FileValue", note: "받기 · 보기 링크" },
    ],
    code: `import { ButtonLink, FileValue } from "kriedombu-ui"

<FileValue name="사업자등록증.pdf" size="1.2MB" actions={<ButtonLink href={url} download>받기</ButtonLink>} />`,
  },
}
