// 템플릿(D10 ④)의 슬롯 형 — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 영역 이름은 닫혀 있고(없는 영역은 받지 않음) · 너비는 열거형만 · 액션 슬롯은 버튼 데이터 하나(요소 · 두 종류 섞기 안 됨)
// 결정 161 G3: 아이콘은 컴포넌트 · 메뉴 버튼 · 위험 · 꺼짐은 보조 슬롯만 · 제출은 주 슬롯만(「더보기」로 접히지 않게) · 인쇄 그림은 템플릿이 정함
// 결정 161 G4: 첫 화면 밴드(OverviewPage hero)는 헤더와 둘 중 하나(h1 하나) · 액션은 링크 · press 둘까지 · 색 · 비율 · 여백은 받지 않음 · 밴드 헤더(header.band)는 켜고 끄기만
// 결정 161 G7: 사이드 영역 sticky는 템플릿의 켜고 끄기 하나(asideSticky — 상세 · 두 열 폼) · 한 열 폼은 받지 않음 · 패널의 sticky(SummaryPanel isSticky)은 제거
// 결정 161 G1: 셸 헤더 · 푸터 슬롯은 닫힌 패턴 — 검색 · 주요 액션 · 계정 · 위 밴드 · 푸터 열은 데이터만(요소 · 너비 · variant · 임계값 숫자는 받지 않음) · 계정 항목은 링크와 press 둘 중 하나
// 결정 162 G15: 가운데 한 페이지(FocusPage)는 템플릿이 패널 · 제목을 그림 — header(제목 · 설명 · 숨김만)를 주면 패널까지 · 로고 행 top · 알림 notice · 상태 · 밴드 · 상위 링크 · 헤더 액션은 받지 않음
// 결정 162 G16: 상세 헤더 위치는 열거형 headerAt(top · aside) — aside면 같은 header 데이터를 사이드 영역 맨 위에 · 사이드 영역 필수 · 헤더 액션 · 밴드 · 상위 링크는 받지 않음
// 결정 162 G17: 상세 본문 영역 sticky는 켜고 끄기 하나(mainSticky — asideSticky와 따로 · 둘 다 켤 수 있음)
// 결정 162 G22: 첫 화면 밴드 eyebrow는 닫힌 글 데이터(hero.eyebrow — 요소는 받지 않음)
// 결정 161 G2: 어드민 사용자 메뉴도 데이터(user.items — 웹 계정과 같은 형 · 요소 · 위험 글은 받지 않음) · 접힘은 플랫 셋(객체 · 쿠키 이름은 받지 않음) · current 통과 · 아래 슬롯 노드(footer)는 없음
import { MailPlus, Plus, UserCog } from "lucide-react"
import {
  AdminFrame,
  DetailPage,
  DocumentPage,
  FocusPage,
  FormPage,
  ListDetailPage,
  ListPage,
  OverviewPage,
  PlainFrame,
  SiteFrame,
  SummaryPanel,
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
  // 통과해야 하는 쓰임 — 열거형 너비 · 데이터 액션 · 판별 유니언의 맞는 분기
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
  <FocusPage
    key="ok3"
    layout="split"
    header={{ title: "로그인" }}
    aside={{ label: "소개", children: "x" }}
  >
    x
  </FocusPage>,
  // 큰 제목(디스플레이 스케일 — 결정 161 G5)은 헤더 데이터의 size 열거형으로
  <ListPage key="ok4" header={{ title: "항목 목록", size: "display" }}>
    x
  </ListPage>,

  // 보조 슬롯의 메뉴 버튼 · 위험 · 꺼짐 · 연 버튼 받기 · 배지 아이콘(결정 161 G3)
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

  // 첫 화면 밴드 · 밴드 헤더(결정 161 G4)
  <OverviewPage
    key="ok6"
    hero={{
      title: ["첫 줄", "둘째 줄"],
      text: "설명",
      primaryAction: { label: "보기", href: "/items", icon: Plus },
      secondaryAction: { label: "요청", onPress: () => {}, icon: MailPlus },
      media: { src: null, alt: "" },
    }}
    notice={<i />}
    loading={{ label: "불러오는 중" }}
  >
    x
  </OverviewPage>,
  <DetailPage
    key="ok7"
    header={{
      title: "t",
      band: true,
      parentLink: { href: "/", label: "목록" },
    }}
    secondaryActions={[{ print: true }]}
  >
    x
  </DetailPage>,
  <FormPage key="ok8" layout="one" header={{ title: "t", band: true }}>
    x
  </FormPage>,

  // 사이드 영역 sticky(결정 161 G7) — 상세(320 · 256 · half 모두) · 두 열 폼
  <DetailPage key="ok9" aside={<i />} asideWidth="half" asideSticky>
    x
  </DetailPage>,
  <FormPage key="ok10" aside={<SummaryPanel title="결제 금액" />} asideSticky>
    x
  </FormPage>,

  // @ts-expect-error 주요 액션은 버튼 데이터 — kui Button 요소도 받지 않음(템플릿이 그린다)
  <ListPage key="1" primaryAction={<button />}>
    x
  </ListPage>,
  <ListPage
    key="2"
    // @ts-expect-error 주요 액션 하나에 링크 · press 둘을 섞지 않음
    primaryAction={{ label: "a", href: "/a", onPress: () => {} }}
  >
    x
  </ListPage>,
  // @ts-expect-error 인쇄는 보조 슬롯만(주요 액션이 아님)
  <DetailPage key="3" primaryAction={{ print: true, label: "인쇄" }}>
    x
  </DetailPage>,
  // @ts-expect-error 주요 액션은 하나 — 배열은 받지 않음
  <DetailPage key="4" primaryAction={ok}>
    x
  </DetailPage>,
  // @ts-expect-error 페이지 너비는 열거형만(page · wide · full) — 임의 값 없음
  <OverviewPage key="5" width="720px">
    x
  </OverviewPage>,
  // @ts-expect-error 목록 템플릿 너비는 page · full(wide 없음 — 필터 영역 + 목록)
  <ListPage key="6" width="wide">
    x
  </ListPage>,
  // @ts-expect-error 사이드 영역 너비는 256 · 320 · half만
  <DetailPage key="7" aside={<i />} asideWidth={300}>
    x
  </DetailPage>,
  // @ts-expect-error 두 열 폼(two)에는 align이 없음(한 열 one만)
  <FormPage key="8" align="center">
    x
  </FormPage>,
  // @ts-expect-error 가운데 한 페이지(center)에는 소개 영역이 없음(split만)
  <FocusPage
    key="9"
    header={{ title: "t" }}
    aside={{ label: "소개", children: "x" }}
  >
    x
  </FocusPage>,
  // @ts-expect-error split은 소개 영역이 필수
  <FocusPage key="10" header={{ title: "t" }} layout="split">
    x
  </FocusPage>,
  // @ts-expect-error 영역 이름은 닫혀 있음 — 없는 영역(footer)은 받지 않음
  <OverviewPage key="11" footer={<i />}>
    x
  </OverviewPage>,
  // @ts-expect-error 모양을 오버라이드하는 className은 받지 않음(DomProps — id · data-* · aria-*만)
  <DetailPage key="12" className="max-w-[480px]">
    x
  </DetailPage>,
  // @ts-expect-error 헤더 글은 데이터 — 요소를 제목으로 받지 않음
  <ListPage key="13" header={{ title: <b>t</b> }}>
    x
  </ListPage>,
  <DocumentPage
    key="14"
    // @ts-expect-error 문서 템플릿 너비는 full · phone만
    width="wide"
    bar={{ back: { href: "/", label: "뒤로" }, title: "t" }}
  >
    x
  </DocumentPage>,
  // @ts-expect-error 목록 옆 상세의 목록 영역은 이름(label)이 필수
  <ListDetailPage key="15" list={{ children: "x" }} />,
  <SiteFrame
    key="16"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    // @ts-expect-error 셸 템플릿의 도구 슬롯은 데이터(href · label · icon) — 요소 배열은 받지 않음
    tools={[<i key="t" />]}
  >
    x
  </SiteFrame>,
  // @ts-expect-error 제목 크기는 page · display 열거형만 — 디스플레이 스케일 이름(hero · 9)이나 숫자는 받지 않음(닫힌 패턴 — 결정 161 G5)
  <ListPage key="18" header={{ title: "t", size: "hero" }}>
    x
  </ListPage>,
  // @ts-expect-error 메뉴 버튼은 보조 슬롯만 — 주 슬롯은 버튼 하나(결정 161 G3-3)
  <DetailPage key="19" primaryAction={role}>
    x
  </DetailPage>,
  <DetailPage
    key="20"
    // @ts-expect-error 인쇄 그림은 템플릿이 줄을 따라 정함 — icon을 받지 않음(G3-2)
    secondaryActions={[{ print: true, icon: Plus }]}
  >
    x
  </DetailPage>,
  <DetailPage
    key="21"
    // @ts-expect-error 제출은 주 슬롯만 — 보조는 「더보기」로 접힐 수 있고 메뉴 항목은 폼 제출이 아님(G3-5)
    secondaryActions={[{ label: "저장", type: "submit" }]}
  >
    x
  </DetailPage>,
  <DetailPage
    key="22"
    // @ts-expect-error 위험 글은 보조 슬롯만(G3-4) — 주 슬롯은 채운 primary 버튼
    primaryAction={{ label: "삭제", tone: "danger", onPress: () => {} }}
  >
    x
  </DetailPage>,
  <DetailPage
    key="23"
    // @ts-expect-error 링크는 꺼지지 않음 — isDisabled는 press · 메뉴 버튼만
    secondaryActions={[{ label: "a", href: "/a", isDisabled: true }]}
  >
    x
  </DetailPage>,
  <ListPage
    key="24"
    // @ts-expect-error 아이콘은 컴포넌트(IconType) — 그린 요소는 받지 않음(크기 · 읽힘은 템플릿이 정함)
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
    // @ts-expect-error 메뉴 버튼은 위험 글을 받지 않음 — 위험 액션은 메뉴 안 항목(tone danger)으로
    secondaryActions={[{ ...role, tone: "danger" }]}
  >
    x
  </DetailPage>,
  // @ts-expect-error meta는 글 — 요소로 끊지 않고 템플릿이 끊는다(G3-7)
  <DetailPage key="27" header={{ title: "t", meta: <b>m</b> }}>
    x
  </DetailPage>,
  <FormPage
    key="28"
    // @ts-expect-error 주요 액션은 꺼지지 않음 — 늘 누를 수 있게 두고 오류로 알림(규칙 10)
    primaryAction={{ label: "저장", type: "submit", isDisabled: true }}
  >
    x
  </FormPage>,
  // @ts-expect-error 첫 화면 밴드와 헤더는 둘 중 하나 — h1은 페이지에 하나(결정 161 G4-1)
  <OverviewPage key="29" hero={{ title: "t" }} header={{ title: "h" }}>
    x
  </OverviewPage>,
  // @ts-expect-error 첫 화면 밴드의 액션은 밴드 안(hero.primaryAction) — 헤더 액션 슬롯은 받지 않음
  <OverviewPage
    key="30"
    hero={{ title: "t" }}
    primaryAction={{ label: "a", href: "/a" }}
  >
    x
  </OverviewPage>,
  <OverviewPage
    key="31"
    // @ts-expect-error 첫 화면 밴드 액션은 링크 · press만 — 제출(폼 없음) · 인쇄 · 메뉴는 받지 않음
    hero={{ title: "t", primaryAction: { label: "저장", type: "submit" } }}
  >
    x
  </OverviewPage>,
  <OverviewPage
    key="32"
    // @ts-expect-error 첫 화면 밴드 액션은 둘까지(주 하나 · 보조 하나) — 액션 배열은 받지 않음
    hero={{ title: "t", actions: [{ label: "a", href: "/a" }] }}
  >
    x
  </OverviewPage>,
  <OverviewPage
    key="33"
    // @ts-expect-error 밴드 바탕 · 글 : 그림 비율 · 여백은 템플릿이 정함(G4-2 · 5 · 6) — 고르지 않음
    hero={{ title: "t", tone: "subtle", ratio: 50 }}
  >
    x
  </OverviewPage>,
  <OverviewPage
    key="34"
    // @ts-expect-error 그림은 데이터(주소 · alt) — 요소는 받지 않고 alt는 필수(장식이면 "")
    hero={{ title: "t", media: { src: "/a.jpg" } }}
  >
    x
  </OverviewPage>,
  <DetailPage
    key="35"
    // @ts-expect-error 밴드 헤더는 켜고 끄기만 — 바탕 역할 이름(G4-5 accent-soft 하나)은 받지 않음
    header={{ title: "t", band: "subtle" }}
  >
    x
  </DetailPage>,
  <ListDetailPage
    key="36"
    // @ts-expect-error 목록 옆 상세(화면 높이 템플릿)는 밴드 헤더를 받지 않음
    header={{ title: "t", band: true }}
    list={{ label: "l", children: "x" }}
  />,
  // @ts-expect-error 한 열 폼(one)은 사이드 영역이 본문 다음 — sticky를 받지 않음(결정 161 G7-6)
  <FormPage key="37" layout="one" aside={<i />} asideSticky>
    x
  </FormPage>,
  // @ts-expect-error sticky는 켜고 끄기만 — 위 틈 · 긴 사이드 영역 처리는 템플릿이 정함(G7-3 · 4)
  <DetailPage key="38" aside={<i />} asideSticky="top">
    x
  </DetailPage>,
  // @ts-expect-error 패널의 sticky(isSticky)는 제거 — sticky로 만드는 길은 템플릿 asideSticky 하나(G7-8)
  <SummaryPanel key="39" title="결제 금액" isSticky />,

  // 사이드 영역 헤더(결정 162 G16) — 같은 header 데이터 · 상태 · 번호 · sticky와 함께
  <DetailPage
    key="ok-g16"
    headerAt="aside"
    header={{
      title: "스테인리스 작업대",
      description: "1200 × 600",
      badge: { tone: "info", label: "새 상품" },
    }}
    aside={<i />}
    asideWidth="half"
    asideSticky
    notice={<i />}
  >
    x
  </DetailPage>,
  <DetailPage key="ok-g16-top" headerAt="top" header={{ title: "t" }}>
    x
  </DetailPage>,
  // @ts-expect-error 사이드 영역 헤더면 헤더 액션을 받지 않음 — 구매 버튼은 사이드 영역 내용(G16-3)
  <DetailPage
    key="g16-1"
    headerAt="aside"
    header={{ title: "t" }}
    aside={<i />}
    primaryAction={ok[0]}
  >
    x
  </DetailPage>,
  // @ts-expect-error 밴드 헤더 · 상위 링크는 헤더가 위일 때만
  <DetailPage
    key="g16-2"
    headerAt="aside"
    header={{ title: "t", band: true }}
    aside={<i />}
  >
    x
  </DetailPage>,
  // @ts-expect-error 사이드 영역 헤더는 사이드 영역이 있어야 함
  <DetailPage key="g16-3" headerAt="aside" header={{ title: "t" }}>
    x
  </DetailPage>,
  // @ts-expect-error 헤더 위치는 열거형(top · aside)만
  <DetailPage key="g16-4" headerAt="side" header={{ title: "t" }} aside={<i />}>
    x
  </DetailPage>,

  // 본문 영역 sticky(결정 162 G17) — 사이드 영역 sticky와 함께 · 사이드 영역 헤더와 함께
  <DetailPage
    key="ok-g17"
    headerAt="aside"
    header={{ title: "t" }}
    aside={<i />}
    asideWidth="half"
    asideSticky
    mainSticky
  >
    x
  </DetailPage>,
  // @ts-expect-error 본문 영역 sticky도 켜고 끄기만 — 위 틈 · 긴 영역 처리는 템플릿이 정함(G17-2 · 3)
  <DetailPage key="g17-1" aside={<i />} mainSticky="top">
    x
  </DetailPage>,

  // 첫 화면 밴드 eyebrow(결정 162 G22)
  <OverviewPage key="ok-g22" hero={{ eyebrow: "거래처 전용", title: "t" }}>
    x
  </OverviewPage>,
  <OverviewPage
    key="g22-1"
    // @ts-expect-error eyebrow는 글만 — 요소(필 · 아이콘)는 받지 않음(G22-1 가)
    hero={{ eyebrow: <b>새 소식</b>, title: "t" }}
  >
    x
  </OverviewPage>,

  // 가운데 한 페이지 헤더(결정 162 G15) — 제목 · 설명 · 숨김 · 로고 행 · 패널 밖 알림
  <FocusPage
    key="ok-g15"
    header={{ title: "로그인", description: "관리자 계정으로 들어갑니다." }}
    top={<p>로고</p>}
    notice={<i />}
  >
    x
  </FocusPage>,
  <FocusPage key="ok-g15-hidden" header={{ title: "로그인", isHidden: true }}>
    x
  </FocusPage>,
  <FocusPage
    key="g15-2"
    header={{
      title: "t",
      // @ts-expect-error 가운데 한 페이지 헤더는 제목 · 설명만 — 상태 배지 · 번호는 받지 않음
      badge: { tone: "info", label: "새" },
    }}
  >
    x
  </FocusPage>,
  <FocusPage
    key="g15-3"
    // @ts-expect-error 제목 크기는 템플릿이 정함(--kui-t — G15-2) · 밴드 · 상위 링크 없음
    header={{ title: "t", size: "display", band: true }}
  >
    x
  </FocusPage>,
  // @ts-expect-error 가운데 한 페이지에는 헤더 액션 슬롯이 없음 — 제출 버튼은 패널 안 폼
  <FocusPage key="g15-4" header={{ title: "t" }} primaryAction={ok[0]}>
    x
  </FocusPage>,
  // 셸 슬롯 데이터(결정 161 G1) — 검색 · 주요 액션 · 계정(링크 · press 그룹) · 위 밴드 · 푸터 여러 열 · 로고 행 · 메뉴 임계값 768
  <SiteFrame
    key="ok-g1"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    navWideFrom={768}
    search={{ action: "/s", label: "상품 검색", placeholder: "p", name: "q" }}
    action={{ label: "견적 요청", href: "/quote" }}
    account={{
      name: "김하나",
      description: "구매 담당",
      avatar: "/me.png",
      items: [
        [{ label: "내 계정", href: "/me" }],
        [{ label: "로그아웃", onPress: (o) => void o }],
      ],
    }}
    top={{
      label: "사이트 안내",
      text: "t",
      shortText: "s",
      action: { label: "자세히", href: "/a" },
    }}
    footer={{
      lines: ["l"],
      logo: true,
      groups: [{ title: "쇼핑", links: [{ href: "/p", label: "상품" }] }],
    }}
  >
    x
  </SiteFrame>,
  <SiteFrame
    key="40"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    // @ts-expect-error 헤더 검색은 데이터(action · label) — 검색 필드 요소는 받지 않음(결정 161 G1-1 닫힌 패턴)
    search={<input />}
  >
    x
  </SiteFrame>,
  <SiteFrame
    key="41"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    // @ts-expect-error 주요 액션은 다른 화면으로 가는 링크 하나 — press · variant는 받지 않음(G1-3)
    action={{ label: "견적 요청", onPress: () => {} }}
  >
    x
  </SiteFrame>,
  <SiteFrame
    key="42"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    account={{
      name: "김하나",
      // @ts-expect-error 계정 항목은 링크(href)와 press(onPress) 둘 중 하나 — 함께 쓰지 않음
      items: [[{ label: "로그아웃", href: "/logout", onPress: () => {} }]],
    }}
  >
    x
  </SiteFrame>,
  <SiteFrame
    key="43"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    // @ts-expect-error 계정 메뉴 항목은 데이터 — 요소(메뉴 · 버튼)를 받지 않음(G1-4 형태는 템플릿이 그림)
    account={{ name: "김하나", items: [[<i key="m" />]] }}
  >
    x
  </SiteFrame>,
  <SiteFrame
    key="44"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    // @ts-expect-error 푸터 열은 제목 + 링크 데이터 — 노드 슬롯(body)은 없음(G1-5)
    footer={{ lines: [], body: <i /> }}
  >
    x
  </SiteFrame>,
  <SiteFrame
    key="45"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    // @ts-expect-error 위 밴드는 Banner strip 데이터(label · text) — 요소는 받지 않음(G1-6)
    top={<div />}
  >
    x
  </SiteFrame>,
  <SiteFrame
    key="46"
    brand={{ name: "b", href: "/" }}
    nav={[]}
    navTitle="메뉴"
    footer={{ lines: [] }}
    // @ts-expect-error 메뉴 임계값은 768 · 1024 열거형만 — 다른 숫자는 받지 않음
    navWideFrom={900}
  >
    x
  </SiteFrame>,
  // 어드민 셸 슬롯(결정 161 G2) — 사용자 메뉴 데이터(웹 계정과 같은 형) · 접힘 셋 · 지금 위치. 모두 선택(옛 쓰임 그대로 — 아래 ok-g2-old)
  <AdminFrame
    key="ok-g2"
    brand={{ name: "관리" }}
    nav={[]}
    crumbs={[{ label: "대시보드" }]}
    user={{
      name: "김담당",
      description: "admin@example.com",
      avatar: "/me.png",
      items: [
        [{ label: "내 계정", href: "/me" }],
        [{ label: "로그아웃", onPress: (o) => void o }],
      ],
    }}
    defaultIsRail
    onRailChange={(rail) => void rail}
    current={null}
  >
    x
  </AdminFrame>,
  <AdminFrame
    key="ok-g2-old"
    brand={{ name: "관리" }}
    nav={[]}
    crumbs={[]}
    user={{ name: "김담당", description: "관리자" }}
    isRail={false}
    current="/orders"
  >
    x
  </AdminFrame>,
  <AdminFrame
    key="50"
    brand={{ name: "관리" }}
    nav={[]}
    crumbs={[]}
    // @ts-expect-error 사용자 메뉴는 데이터 — 요소(메뉴 · 버튼)를 user에 넣지 않음(G2-1 B · 노드 슬롯 후보 A가 아님)
    user={<i />}
  >
    x
  </AdminFrame>,
  <AdminFrame
    key="51"
    brand={{ name: "관리" }}
    nav={[]}
    crumbs={[]}
    user={{
      name: "김담당",
      // @ts-expect-error 사용자 메뉴 항목은 그룹 배열(그룹 사이 구분선 — G2-4) — 플랫 항목 배열은 받지 않음
      items: [{ label: "내 계정", href: "/me" }],
    }}
  >
    x
  </AdminFrame>,
  <AdminFrame
    key="52"
    brand={{ name: "관리" }}
    nav={[]}
    crumbs={[]}
    user={{
      name: "김담당",
      // @ts-expect-error 항목 글 색은 고르지 않음 — 로그아웃도 보통 글(G2-2 나)
      items: [[{ label: "로그아웃", onPress: () => {}, tone: "danger" }]],
    }}
  >
    x
  </AdminFrame>,
  <AdminFrame
    key="53"
    brand={{ name: "관리" }}
    nav={[]}
    crumbs={[]}
    // @ts-expect-error 접힘은 플랫 셋(defaultIsRail · isRail · onRailChange) — 객체 · 쿠키 이름(저장은 앱이 맡음 — 후보 C가 아님)은 받지 않음
    rail={{ cookie: "adminnav" }}
  >
    x
  </AdminFrame>,
  <AdminFrame
    key="54"
    brand={{ name: "관리" }}
    nav={[]}
    crumbs={[]}
    // @ts-expect-error 아래 슬롯은 user 데이터로만 — footer 노드 슬롯은 열지 않음
    footer={<i />}
  >
    x
  </AdminFrame>,
  // @ts-expect-error 셸 없는 템플릿도 style을 받지 않음
  <PlainFrame key="17" style={{ padding: 0 }}>
    x
  </PlainFrame>,
  // 목록 옆 상세 머리 — 다른 페이지 템플릿과 같은 이름의 주요 · 보조 액션과 얼럿 슬롯 · 상세 칸 안쪽 여백(inset 기본 · flush)
  <ListDetailPage
    key="ld-actions"
    header={{ title: "신청서" }}
    primaryAction={{ label: "신청서 등록", href: "/new" }}
    secondaryActions={secs}
    notice={<i />}
    list={{ label: "l", children: "x" }}
    detail={{ label: "d", variant: "flush", children: "x" }}
  />,
  <ListDetailPage
    key="ld-variant"
    list={{ label: "l", children: "x" }}
    // @ts-expect-error 상세 칸 안쪽 여백은 inset · flush만 — 크기 값은 받지 않음
    detail={{ label: "d", variant: "card", children: "x" }}
  />,
  <ListDetailPage
    key="ld-primary"
    list={{ label: "l", children: "x" }}
    // @ts-expect-error 주요 액션은 데이터 — 요소는 받지 않음
    primaryAction={<button />}
  />,
  // 셸 없는 템플릿의 바닥 — 줄(children) · 데모 밴드(strip — SiteFrame top과 같은 데이터)
  <PlainFrame
    key="pf-footer"
    footer={{
      children: "x",
      strip: { label: "사이트 안내", text: "체험판입니다" },
    }}
  >
    x
  </PlainFrame>,
  // 헤더 데이터는 id · data-* · aria-*를 헤더 루트에 그대로(쓰는 앱 요청) — 모양(className · style)은 받지 않음
  <ListPage key="lp-head-data" header={{ title: "t", "data-testid": "h" }}>
    x
  </ListPage>,
  <OverviewPage key="op-head-data" header={{ title: "t", "data-area": "head" }}>
    x
  </OverviewPage>,
  <FocusPage key="fo-head-data" header={{ title: "t", "data-testid": "h" }}>
    x
  </FocusPage>,
  <DocumentPage
    key="doc-bar-data"
    bar={{ back: { href: "/", label: "목록" }, title: "t", "data-testid": "b" }}
  >
    x
  </DocumentPage>,
  <DetailPage
    key="dp-aside-data"
    headerAt="aside"
    header={{ title: "t", "data-testid": "h" }}
    aside="x"
  >
    x
  </DetailPage>,
  <ListPage
    key="lp-head-class"
    // @ts-expect-error 헤더 데이터는 className을 받지 않음(DomProps)
    header={{ title: "t", className: "x" }}
  >
    x
  </ListPage>,
  <FocusPage
    key="fo-head-style"
    // @ts-expect-error 가운데 한 페이지 헤더도 style을 받지 않음
    header={{ title: "t", style: { padding: 0 } }}
  >
    x
  </FocusPage>,
  <PlainFrame
    key="pf-footer-style"
    // @ts-expect-error 바닥도 style을 받지 않음(DomProps)
    footer={{ children: "x", style: { padding: 0 } }}
  >
    x
  </PlainFrame>,
]
