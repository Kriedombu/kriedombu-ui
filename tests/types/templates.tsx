// 틀(D10 ④)의 슬롯 형 — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 영역 이름은 닫혀 있고(없는 영역은 받지 않음) · 폭은 열거형만 · 행동 자리는 단추 자료 하나(요소 · 두 갈래 섞기 안 됨)
// 결정 161 G3: 아이콘은 컴포넌트 · 메뉴 단추 · 위험 · 꺼짐은 보조 자리만 · 제출은 주 자리만(「더보기」로 접히지 않게) · 인쇄 그림은 틀이 정함
import { MailPlus, Plus, UserCog } from "lucide-react"
import {
  DetailPage,
  DocumentPage,
  FocusPage,
  FormPage,
  ListDetailPage,
  ListPage,
  OverviewPage,
  PlainFrame,
  SiteFrame,
  type MenuAction,
  type PageAction,
  type SecondaryAction,
} from "kriedombu-ui"

const ok: PageAction[] = [
  { label: "등록", href: "/new", icon: Plus },
  { label: "승인", onPress: () => {}, isPending: true },
  { label: "저장", type: "submit", "data-testid": "save" },
]
const role: MenuAction = {
  label: "역할 변경",
  icon: UserCog,
  isDisabled: false,
  menu: [
    { id: "r", selectionMode: "single", items: [{ id: "a", label: "a" }] },
  ],
  onAction: (id, opener) => void [id, opener],
}
const secs: SecondaryAction[] = [
  role,
  { print: true },
  { label: "복제", href: "/copy", tone: "danger" },
  { label: "삭제", tone: "danger", isDisabled: true, onPress: (o) => void o },
]

export const cases = [
  // 통과해야 하는 쓰임 — 열거형 폭 · 자료 행동 · 판별 유니언의 맞는 갈래
  <OverviewPage
    key="ok1"
    width="full"
    header={{ title: "t", badge: { tone: "success", label: "끝" } }}
    primaryAction={ok[0]}
    secondaryActions={[{ print: true }, { label: "승인", onPress: () => {} }]}
  >
    x
  </OverviewPage>,
  <FormPage key="ok2" layout="one" align="center" aside={<i />}>
    x
  </FormPage>,
  <FocusPage key="ok3" layout="split" aside={{ label: "소개", children: "x" }}>
    x
  </FocusPage>,
  // 큰 제목(표시 단계 — 결정 161 G5)은 머리 자료의 size 열거형으로
  <ListPage key="ok4" header={{ title: "항목 목록", size: "display" }}>
    x
  </ListPage>,

  // 보조 자리의 메뉴 단추 · 위험 · 꺼짐 · 연 단추 받기 · 배지 아이콘(결정 161 G3)
  <DetailPage
    key="ok5"
    header={{
      title: "t",
      badge: { tone: "info", label: "초대", icon: MailPlus },
    }}
    secondaryActions={secs}
    primaryAction={{ label: "다시 보내기", icon: MailPlus, onPress: () => {} }}
  >
    x
  </DetailPage>,

  // @ts-expect-error 주 행동은 단추 자료 — kui Button 요소도 받지 않음(틀이 그린다)
  <ListPage key="1" primaryAction={<button />}>
    x
  </ListPage>,
  <ListPage
    key="2"
    // @ts-expect-error 주 행동 하나에 링크 · 누름 둘을 섞지 않음
    primaryAction={{ label: "a", href: "/a", onPress: () => {} }}
  >
    x
  </ListPage>,
  // @ts-expect-error 인쇄는 보조 자리만(주 행동이 아님)
  <DetailPage key="3" primaryAction={{ print: true, label: "인쇄" }}>
    x
  </DetailPage>,
  // @ts-expect-error 주 행동은 하나 — 배열은 받지 않음
  <DetailPage key="4" primaryAction={ok}>
    x
  </DetailPage>,
  // @ts-expect-error 페이지 폭은 열거형만(page · wide · full) — 임의 값 없음
  <OverviewPage key="5" width="720px">
    x
  </OverviewPage>,
  // @ts-expect-error 목록 틀 폭은 page · full(wide 없음 — 필터 칸 + 목록)
  <ListPage key="6" width="wide">
    x
  </ListPage>,
  // @ts-expect-error 옆칸 폭은 256 · 320 · half만
  <DetailPage key="7" aside={<i />} asideWidth={300}>
    x
  </DetailPage>,
  // @ts-expect-error 두 열 폼(two)에는 align이 없음(한 열 one만)
  <FormPage key="8" align="center">
    x
  </FormPage>,
  // @ts-expect-error 가운데 한 장(center)에는 소개 칸이 없음(split만)
  <FocusPage key="9" aside={{ label: "소개", children: "x" }}>
    x
  </FocusPage>,
  // @ts-expect-error split은 소개 칸이 필수
  <FocusPage key="10" layout="split">
    x
  </FocusPage>,
  // @ts-expect-error 영역 이름은 닫혀 있음 — 없는 영역(footer)은 받지 않음
  <OverviewPage key="11" footer={<i />}>
    x
  </OverviewPage>,
  // @ts-expect-error 모양을 덮는 className은 받지 않음(DomProps — id · data-* · aria-*만)
  <DetailPage key="12" className="max-w-[480px]">
    x
  </DetailPage>,
  // @ts-expect-error 머리 글은 자료 — 요소를 제목으로 받지 않음
  <ListPage key="13" header={{ title: <b>t</b> }}>
    x
  </ListPage>,
  <DocumentPage
    key="14"
    // @ts-expect-error 문서 틀 폭은 full · phone만
    width="wide"
    bar={{ back: { href: "/", label: "뒤로" }, title: "t" }}
  >
    x
  </DocumentPage>,
  // @ts-expect-error 목록 옆 상세의 목록 칸은 이름(label)이 필수
  <ListDetailPage key="15" list={{ children: "x" }} />,
  <SiteFrame
    key="16"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    // @ts-expect-error 셸 틀의 도구 자리는 자료(href · label · icon) — 요소 배열은 받지 않음
    tools={[<i key="t" />]}
  >
    x
  </SiteFrame>,
  // @ts-expect-error 제목 크기는 page · display 열거형만 — 표시 단계 이름(hero · 9)이나 숫자는 받지 않음(닫힌 꼴 — 결정 161 G5)
  <ListPage key="18" header={{ title: "t", size: "hero" }}>
    x
  </ListPage>,
  // @ts-expect-error 메뉴 단추는 보조 자리만 — 주 자리는 단추 하나(결정 161 G3-3)
  <DetailPage key="19" primaryAction={role}>
    x
  </DetailPage>,
  <DetailPage
    key="20"
    // @ts-expect-error 인쇄 그림은 틀이 줄을 따라 정함 — icon을 받지 않음(G3-2)
    secondaryActions={[{ print: true, icon: Plus }]}
  >
    x
  </DetailPage>,
  <DetailPage
    key="21"
    // @ts-expect-error 제출은 주 자리만 — 보조는 「더보기」로 접힐 수 있고 메뉴 항목은 폼 제출이 아님(G3-5)
    secondaryActions={[{ label: "저장", type: "submit" }]}
  >
    x
  </DetailPage>,
  <DetailPage
    key="22"
    // @ts-expect-error 위험 글은 보조 자리만(G3-4) — 주 자리는 채운 주 단추
    primaryAction={{ label: "삭제", tone: "danger", onPress: () => {} }}
  >
    x
  </DetailPage>,
  <DetailPage
    key="23"
    // @ts-expect-error 링크는 꺼지지 않음 — isDisabled는 누름 · 메뉴 단추만
    secondaryActions={[{ label: "a", href: "/a", isDisabled: true }]}
  >
    x
  </DetailPage>,
  <ListPage
    key="24"
    // @ts-expect-error 아이콘은 컴포넌트(IconType) — 그린 요소는 받지 않음(크기 · 읽힘은 틀이 정함)
    primaryAction={{ label: "등록", href: "/new", icon: <Plus /> }}
  >
    x
  </ListPage>,
  <DetailPage
    key="25"
    // @ts-expect-error 배지 아이콘도 컴포넌트 — 요소는 받지 않음(G3-8)
    header={{ title: "t", badge: { tone: "info", label: "b", icon: <i /> } }}
  >
    x
  </DetailPage>,
  <DetailPage
    key="26"
    // @ts-expect-error 메뉴 단추는 위험 글을 받지 않음 — 위험 행동은 메뉴 안 항목(tone danger)으로
    secondaryActions={[{ ...role, tone: "danger" }]}
  >
    x
  </DetailPage>,
  // @ts-expect-error meta는 글 — 요소로 끊지 않고 틀이 끊는다(G3-7)
  <DetailPage key="27" header={{ title: "t", meta: <b>m</b> }}>
    x
  </DetailPage>,
  <FormPage
    key="28"
    // @ts-expect-error 주 행동은 꺼지지 않음 — 늘 누를 수 있게 두고 오류로 알림(규칙 10)
    primaryAction={{ label: "저장", type: "submit", isDisabled: true }}
  >
    x
  </FormPage>,
  // @ts-expect-error 셸 없는 틀도 style을 받지 않음
  <PlainFrame key="17" style={{ padding: 0 }}>
    x
  </PlainFrame>,
]
