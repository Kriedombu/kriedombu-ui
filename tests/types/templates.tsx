// 틀(D10 ④)의 슬롯 형 — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 영역 이름은 닫혀 있고(없는 영역은 받지 않음) · 폭은 열거형만 · 행동 자리는 단추 자료 하나(요소 · 두 갈래 섞기 안 됨)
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
  type PageAction,
} from "kriedombu-ui"

const ok: PageAction[] = [
  { label: "등록", href: "/new" },
  { label: "승인", onPress: () => {}, isPending: true },
  { label: "저장", type: "submit", "data-testid": "save" },
]

export const cases = [
  // 통과해야 하는 쓰임 — 열거형 폭 · 자료 행동 · 판별 유니언의 맞는 갈래
  <OverviewPage
    key="ok1"
    width="full"
    header={{ title: "t", badge: { tone: "success", label: "끝" } }}
    primaryAction={ok[0]}
    secondaryActions={[{ print: true }, ok[1]]}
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
  // @ts-expect-error 셸 없는 틀도 style을 받지 않음
  <PlainFrame key="17" style={{ padding: 0 }}>
    x
  </PlainFrame>,
]
