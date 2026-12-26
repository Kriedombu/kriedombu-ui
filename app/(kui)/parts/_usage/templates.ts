// 사용법 — 템플릿(T1-T10 · 원칙 1 「배치 셋」) · 근거 Primer PageLayout · Polaris s-page · SAP Fiori 화면 패턴 · Atlassian navigation-system
// 템플릿 선택: 여러 객체면 ListPage, 한 객체면 DetailPage, 입력이면 FormPage, 패널 여럿이면 OverviewPage, 목록 옆 상세면 ListDetailPage,
// 문서 + 패널이면 DocumentPage, 셸 밖 한 가지 일이면 FocusPage — 셸은 웹 SiteFrame · 어드민 AdminFrame · 셸 없음 PlainFrame
import type { Usage } from "../usage.ts"

export const TEMPLATES: Record<string, Usage> = {
  "site-frame": {
    when: "웹(쇼핑몰 · 안내) 셸 — 위 밴드(top — Banner strip 데이터 · sticky 헤더 밖이라 내리면 사라짐) · 헤더(로고 · 메뉴 · 검색 · 아이콘 링크 · 모드 · 주요 액션 · 계정 · 드로어) · 본문 · 푸터(여러 열 · 로고 행 · 글 줄 · 하단 메뉴)을 한 번에. 앱 레이아웃에 하나. 슬롯은 데이터로만 받고(닫힌 패턴) 순서 · 좁은 너비 옮김은 템플릿이 정함",
    avoid:
      "어드민은 AdminFrame · 로그인처럼 셸이 없는 화면은 PlainFrame. Shell · StickyHeader · main을 앱이 직접 짜지 않음(kui/no-page-skeleton). 헤더에 넣을 요소(검색 필드 · 계정 버튼 · 액션 버튼)를 직접 그리지 않음 — search · account · action 데이터로",
    props: [
      {
        name: "nav",
        of: "SiteFrame",
        note: "메뉴 — navWideFrom(768 · 1024 기본)부터 가로 링크, 그 아래는 메뉴 · 모드 · 계정이 드로어로",
      },
      {
        name: "search",
        of: "SiteFrame",
        note: "헤더 검색 데이터(action 결과 주소 — 질의 없이 · label · placeholder · name) — 영역 1024부터 넓은 필드, 아래는 돋보기 → 위 드로어",
      },
      {
        name: "action",
        of: "SiteFrame",
        note: "주요 액션 하나(label · href — solid 버튼) — 영역 640부터 헤더, 아래는 드로어 항목. 아이콘 링크는 tools(href · label · icon · count)",
      },
      {
        name: "account",
        of: "SiteFrame",
        note: "계정 메뉴(로그인한 때) — name · description · avatar · items(그룹 배열 — 링크 href · press onPress). 이니셜 아바타 + 이름 메뉴 버튼",
      },
      {
        name: "footer",
        of: "SiteFrame",
        note: "푸터 — groups(여러 열 · 열 제목 + 링크) · logo(로고 행) · lines(글 줄) · links(하단 메뉴)",
      },
    ],
    code: `import { SiteFrame } from "kriedombu-ui"

<SiteFrame
  brand={{ name: "자재몰", href: "/" }}
  nav={[{ href: "/products", label: "상품" }]}
  navTitle="자재몰"
  search={{ action: "/products", label: "상품 검색" }}
  action={{ label: "견적 요청", href: "/quote" }}
  account={{
    name: "김하나",
    items: [
      [{ label: "주문 내역", href: "/me/orders" }],
      [{ label: "로그아웃", onPress: signOut }],
    ],
  }}
  footer={{
    groups: [{ title: "고객 지원", links: [{ href: "/help", label: "도움말" }] }],
    logo: true,
    lines: ["상호 · 사업자 정보"],
  }}
>
  {children}
</SiteFrame>`,
  },
  "admin-frame": {
    when: "어드민 셸 — 사이드바(로고 · 메뉴 · 사람 · 사용자 메뉴) · 상단 바(메뉴 버튼 · 접기 · 지금 위치 · 모드) · 본문. 앱 레이아웃에 하나. 사용자 메뉴 · 접힘 · 지금 위치는 데이터와 플랫 속성으로 받음",
    avoid:
      "웹은 SiteFrame. SideNav.Root · Shell을 앱이 직접 짜지 않음(kui/no-page-skeleton). 사용자 메뉴(Menu · Button · Person)를 직접 구성하지 않음 — user.items 데이터로. 접힘 쿠키는 패키지가 쓰지 않음 — 앱이 읽고 적음",
    props: [
      { name: "brand", of: "AdminFrame", note: "로고 행 — 이름 · 그림" },
      {
        name: "nav",
        of: "AdminFrame",
        note: "사이드 내비게이션 그룹(SideNavGroup) — 지금 위치는 current(href · 안 주면 NavLocation 주소로 가장 구체적인 링크 하나)",
      },
      {
        name: "user",
        of: "AdminFrame",
        note: "아래 영역의 사람 — name · description · avatar · items(사용자 메뉴 그룹 배열 — 링크 href · press onPress · 그룹 사이 구분선). items가 있으면 사람 행이 메뉴 버튼(접힌 사이드바에서는 얼굴 + 이름 툴팁)",
      },
      {
        name: "crumbs",
        of: "AdminFrame",
        note: "상단 바의 지금 위치 — 마지막 조각은 화면이 SetCrumb으로 바꿈",
      },
      {
        name: "defaultIsRail",
        of: "AdminFrame",
        note: "첫 접힘 — 서버 레이아웃이 쿠키를 읽어 전달하면 첫 렌더부터 그 너비. 바꿀 때는 onRailChange(앱이 쿠키에 적음) · 제어는 isRail",
      },
    ],
    code: `import { AdminFrame } from "kriedombu-ui"

// 접힘 기억은 앱이 맡음 — 서버 레이아웃이 (await cookies()).get("adminnav")로 읽어 initialRail을 전달하고, 바뀌면 쿠키에 적는다
<AdminFrame
  brand={{ name: "관리" }}
  nav={groups}
  crumbs={[{ label: "대시보드" }]}
  user={{
    name: me.name,
    description: me.email,
    items: [
      [{ label: "내 계정", href: "/me" }],
      [{ label: "로그아웃", onPress: signOut }],
    ],
  }}
  defaultIsRail={initialRail}
  onRailChange={(rail) => {
    document.cookie = \`adminnav=\${rail ? "rail" : "open"}; path=/; max-age=31536000; samesite=lax\`
  }}
>
  {children}
</AdminFrame>`,
  },
  "plain-frame": {
    when: "셸 없는 화면(로그인 · 안내 한 페이지) — main 하나와 페이지 바탕만",
    avoid: "헤더 · 사이드바가 있는 화면은 SiteFrame · AdminFrame",
    props: [
      {
        name: "footer",
        of: "PlainFrame",
        note: "바닥(고정 크기 화면의 아래 줄) — children(바닥 줄) · strip(데모 밴드 — SiteFrame top과 같은 데이터). 짧은 화면에서도 화면 아래 끝 · 긴 화면은 내용 뒤",
      },
    ],
    propsNote:
      "영역이 main 하나뿐이라 속성은 바닥(footer)과 id · data-* · aria-*(DomProps)뿐 — 안에 FocusPage나 ErrorState page를 둔다",
    code: `import { FocusPage, PlainFrame } from "kriedombu-ui"

<PlainFrame>
  <FocusPage header={{ title: "로그인" }}>{form}</FocusPage>
</PlainFrame>`,
  },
  "list-page": {
    when: "여러 객체를 고르고 찾는 화면(주문 목록 · 상품 목록) — 헤더 · 주요 액션 · 얼럿 · 목록, 왼쪽 필터 영역은 filter",
    avoid: "한 객체는 DetailPage · 목록 옆에 상세를 붙이면 ListDetailPage",
    props: [
      {
        name: "header",
        of: "ListPage",
        note: '제목 · 설명 · 건수(meta) — 글 데이터(긴 글은 템플릿이 영역 안에서 끊음) · 큰 제목은 size: "display"(디스플레이 스케일) · band: true면 헤더 행을 템플릿 맨 위 화면 너비 밴드에(필터 영역 위) · id · data-* · aria-*는 헤더 루트(page-head)에 그대로(일곱 페이지 템플릿 같음)',
      },
      {
        name: "primaryAction",
        of: "ListPage",
        note: "주요 액션 버튼 하나 — 링크(href) · press(onPress) · 제출(type submit) 가운데 하나의 데이터. 글 앞 아이콘은 icon(컴포넌트 — 한 줄에서 섞지 않음). press는 isDisabled(잠깐 못 씀) · disabledReason(이유 — 액션 바 아래 보이는 글 · 버튼은 흐린 채 포커스를 받아 이유와 함께 읽힘). 권한 때문에 끝내 못 쓰면 숨기는 것이 Carbon의 규칙",
      },
      {
        name: "filter",
        of: "ListPage",
        note: "왼쪽 필터 영역 — 이름(label)과 내용",
      },
      { name: "width", of: "ListPage", note: "page(1200) · full" },
      {
        name: "loading",
        of: "ListPage",
        note: "불러오는 중 — 템플릿이 본문을 스켈레톤 그룹으로(읽는 글 label)",
      },
    ],
    code: `import { Plus } from "lucide-react"
import { ListPage } from "kriedombu-ui"

<ListPage
  header={{ title: "주문 관리", meta: "전체 12건" }}
  primaryAction={{ label: "상품 등록", icon: Plus, href: "/products/new" }}
>
  {table}
</ListPage>`,
  },
  "detail-page": {
    when: "한 객체를 보는 화면(주문 상세 · 상품 상세) — 헤더(상태 · 웹은 상위 링크) · 액션 · 얼럿 · 본문 + 사이드 영역",
    avoid: "입력 · 제출이 주인 화면은 FormPage",
    props: [
      {
        name: "header",
        of: "DetailPage",
        note: "제목 · 상위 링크(parentLink — 웹 셸만 · 어드민은 상단 바 현재 위치) · 상태(badge tone · label · 뜻 있는 아이콘 icon) · 보조 줄(meta — 긴 이메일 · 번호는 템플릿이 끊음) · band: true면 헤더 행(액션 포함)을 화면 너비 밴드에(바탕 · 위아래 여백은 템플릿이 정함). 헤더 아래 얼럿은 notice",
      },
      {
        name: "headerAt",
        of: "DetailPage",
        note: 'top(기본 · 두 열 위 전체 너비) · "aside"면 같은 header를 사이드 영역 맨 위 헤더로(상품 상세 — 제목이 사진 옆 · 한 열이면 사진 → 제목 → 구매 영역). aside면 헤더 액션 · 밴드 · 상위 링크를 받지 않음 — 구매 버튼은 사이드 영역 내용',
      },
      {
        name: "secondaryActions",
        of: "DetailPage",
        note: '보조 액션 데이터 — 테두리 버튼(위험 글 tone: "danger" · 꺼짐 isDisabled) · 인쇄({ print: true }) · 이름 붙은 메뉴({ label, menu, onAction } — 꺾쇠 버튼). 넓으면 둘까지 보이고 나머지 · 좁으면(부모 480 아래) 모두 템플릿이 「더보기」로 접음. 보조가 하나면 접지 않고 버튼 그대로(칸에 안 들어가면 한 열로 쌓음). onPress · onAction은 연 버튼(opener)을 받음 — 확인 다이얼로그가 닫히면 포커스를 돌려줄 위치',
      },
      {
        name: "aside",
        of: "DetailPage",
        note: "사이드 영역(요약 · 활동 · 구매 영역) — 너비는 asideWidth 320(기본) · 256 · half",
      },
      {
        name: "asideSticky",
        of: "DetailPage",
        note: "내릴 때 사이드 영역이 슬롯째 sticky — 두 열일 때만(320 · 256 부모 800 · half 부모 760) 헤더 아래 --sec · 사이드 영역이 화면보다 길면 sticky가 아님 · 한 열은 본문 아래. 사이드 영역 안 패널에 sticky를 걸지 않음(SummaryPanel isSticky는 제거). 본문 영역(사진 영역)은 mainSticky — 같은 위 틈 · 같은 기준 · 영역마다 따로 측정(둘 다 켜면 짧은 영역이 sticky)",
      },
    ],
    code: `import { DetailPage } from "kriedombu-ui"

<DetailPage
  header={{ title: "OR-1124-01", badge: { tone: "warning", label: "승인 대기" } }}
  secondaryActions={[
    { label: "상태 변경", menu: statusSections, onAction: changeStatus },
    { print: true },
    { label: "삭제", tone: "danger", onPress: (opener) => askDelete(opener) },
  ]}
  primaryAction={{ label: "승인", onPress: approve }}
  aside={summary}
  asideSticky
>
  {sections}
</DetailPage>

<DetailPage
  headerAt="aside"
  header={{ title: product.name, description: product.spec }}
  asideWidth="half"
  asideSticky
  mainSticky
  aside={buyPanel}
>
  {gallery}
</DetailPage>`,
  },
  "form-page": {
    when: "입력하고 제출하는 화면(등록 · 주문서) — two는 헤더 오른쪽 [취소][저장] · one은 한 열 560 · 버튼 맨 아래",
    avoid:
      "한 칸씩 고치는 설정은 OverviewPage + EditableSection · 셸 밖 로그인은 FocusPage",
    props: [
      {
        name: "layout",
        of: "FormPage",
        note: "two(기본 · 본문 + 사이드 영역 320) · one(한 열)",
      },
      {
        name: "align",
        of: "FormPage",
        note: "one의 위치 — start · center(two에는 없음)",
      },
      {
        name: "primaryAction",
        of: "FormPage",
        note: '제출은 { type: "submit" }(주 슬롯만) — 폼 요소는 앱이 템플릿 밖을 래퍼 · 폼의 [취소][저장]은 「더보기」로 접지 않음',
      },
      { name: "aside", of: "FormPage", note: "사이드 영역(요약 · 판매 설정)" },
      {
        name: "asideSticky",
        of: "FormPage",
        note: "two의 사이드 영역(결제 금액)이 내릴 때 슬롯째 sticky — 부모 800부터 · 화면보다 길면 sticky가 아님(one에는 없음)",
      },
    ],
    code: `import { FormPage } from "kriedombu-ui"

<form aria-label="상품 등록" action="/admin/products" method="post" onSubmit={submit}>
  <FormPage
    header={{ title: "상품 등록" }}
    secondaryActions={[{ label: "취소", href: "/admin" }]}
    primaryAction={{ label: "저장", type: "submit" }}
  >
    {fields}
  </FormPage>
</form>`,
  },
  "overview-page": {
    when: "패널 여럿을 위에서 아래로(대시보드 · 설정 · 보고서) — 헤더 · 얼럿 · 패널",
    avoid: "한 객체의 상세는 DetailPage · 목록은 ListPage",
    props: [
      {
        name: "header",
        of: "OverviewPage",
        note: "제목 · 설명 · band: true면 헤더 행을 화면 너비 밴드에",
      },
      {
        name: "hero",
        of: "OverviewPage",
        note: "첫 화면 밴드 — 헤더 대신 템플릿 맨 위 화면 너비 밴드(eyebrow · 제목 h1 · 설명 · 주요 액션 · 보조 액션 · 끝까지 닿는 그림). 글 60 : 그림 40 · 밴드 760 아래는 그림이 글 아래 16:9 · 제목 크기 · 바탕 · 여백은 템플릿이 정함. eyebrow는 글만(h1 밖 위 · 흐린 작은 글) · 설명은 한 단계 큰 보조 텍스트(--kui-s)로 제목 아래 24. header와 함께 받지 않음",
      },
      { name: "notice", of: "OverviewPage", note: "헤더 아래 얼럿 슬롯" },
      {
        name: "width",
        of: "OverviewPage",
        note: "page(1200) · wide(880) · full",
      },
      {
        name: "loading",
        of: "OverviewPage",
        note: "불러오는 중 — 헤더(header)가 없으면 제목 위치 스켈레톤도 템플릿이 그림",
      },
    ],
    code: `import { OverviewPage } from "kriedombu-ui"

<OverviewPage width="full" header={{ title: "대시보드" }}>
  {panels}
</OverviewPage>

<OverviewPage
  hero={{
    eyebrow: "거래처 전용 자재몰",
    title: ["필요한 상품을 찾아", "바로 견적을 요청하세요"],
    text: "수량과 배송지를 선택하면 지금 받을 수 있는지 먼저 알려 드립니다.",
    primaryAction: { label: "상품 보기", href: "/products" },
    secondaryAction: { label: "견적 요청", href: "/quote" },
    media: { src: heroImage, alt: "" },
  }}
>
  {sections}
</OverviewPage>`,
  },
  "list-detail-page": {
    when: "목록 옆에 고른 행의 상세를 붙이는 화면(신청서 검토) — 부모 800부터 표 1fr + 상세 400, 아래는 한 번에 하나",
    avoid: "상세를 다른 주소로 여는 목록은 ListPage + DetailPage",
    props: [
      {
        name: "list",
        of: "ListDetailPage",
        note: "목록 영역 — 이름 · 내용 · 비었는지. 안에 둔 DataTable은 minWidth를 주지 않으면 최소 너비 0(칸을 따름 — 다른 자리 기본 760)",
      },
      {
        name: "detail",
        of: "ListDetailPage",
        note: "상세 영역 — 이름 · 내용(없으면 한 열) · variant(inset 기본 — 안쪽 여백 --kui-card-p · flush 0 — 안에서 스크롤 칸 · 칸 끝까지 닿는 선을 앱이 그릴 때)",
      },
      {
        name: "showDetail",
        of: "ListDetailPage",
        note: "좁은 너비에서 상세만 보임(헤더 · 목록 숨음 · 얼럿은 보임). 넓은 너비에서 행을 바꿨을 때 읽을 글은 announce",
      },
      {
        name: "primaryAction",
        of: "ListDetailPage",
        note: "헤더 행 주요 액션 — 다른 페이지 템플릿과 같은 데이터. 보조는 secondaryActions(넘치면 「더보기」 · 부모 480 아래는 「더보기」 하나)",
      },
      {
        name: "notice",
        of: "ListDetailPage",
        note: "머리 아래 얼럿(결과 알림) — 머리 칸 밖 전체 너비라 좁은 너비에서 상세만 보여도 남음",
      },
    ],
    code: `import { ListDetailPage } from "kriedombu-ui"

<ListDetailPage
  header={{ title: "신청서" }}
  list={{ label: "신청서 목록", children: table }}
  detail={{ label: "신청서 상세", children: panel }}
  showDetail={Boolean(current)}
/>`,
  },
  "document-page": {
    when: "화면 높이를 다 쓰는 작업 영역(문서 검토 · 작성) — 헤더 행(뒤로 · 제목 · 앞뒤 이동) + 남은 높이(SplitPane)",
    avoid: "글을 읽기만 하는 화면은 DetailPage",
    props: [
      {
        name: "bar",
        of: "DocumentPage",
        note: "헤더 행 — 뒤로(back) · 제목(h1 · 한 줄 말줄임) · 앞뒤 이동(pager)",
      },
      {
        name: "width",
        of: "DocumentPage",
        note: "full(화면 높이 템플릿) · phone(폰 너비 480)",
      },
    ],
    propsNote:
      "영역이 헤더 행 · 본문 둘뿐이라 속성 둘 — 본문은 children(SplitPane)",
    code: `import { DocumentPage, SplitPane } from "kriedombu-ui"

<DocumentPage bar={{ back: { href: "/list", label: "목록" }, title: "AP-001" }}>
  <SplitPane label="문서와 패널 사이">
    {doc}
    {panel}
  </SplitPane>
</DocumentPage>`,
  },
  "focus-page": {
    when: "셸 밖에서 한 가지 일(로그인 · 가입) — 화면 높이 가운데 한 열(최대 400), split은 소개와 반반. 패널 · 패널 안 맨 위 제목(h1 — 다른 페이지 템플릿 제목과 같은 크기) · 설명은 템플릿이 그림(header)",
    avoid:
      "안내 한 페이지(오류 · 권한 없음)은 ErrorState variant page. 패널 안에 네이티브 h1 · SectionHead level 1로 제목을 그리지 않음(kui/no-page-skeleton) — header로",
    props: [
      {
        name: "header",
        of: "FocusPage",
        note: "페이지 제목 · 설명 글(보이지 않는 제목은 isHidden) — 템플릿이 패널을 그리고 패널 안 맨 위에 둠 · children은 패널 안 내용(폼). 상태 · 번호 · 밴드 · 크기 · 헤더 액션은 받지 않음",
      },
      {
        name: "top",
        of: "FocusPage",
        note: "패널 위 앱 노드(로고 행 — 고리 + 이름) · 패널과 사이 16",
      },
      {
        name: "notice",
        of: "FocusPage",
        note: "패널 밖 위 얼럿 슬롯(로그인 실패 Alert) — 패널 안에 얼럿을 두지 않음",
      },
      {
        name: "bottom",
        of: "FocusPage",
        note: "패널 아래 앱 노드(가입 링크 · 도움말) — 패널 밖 · 사이 16 · 패널을 하나 더 두지 않음",
      },
      {
        name: "aside",
        of: "FocusPage",
        note: "layout split(기본은 center)의 소개 영역 — 이름(label)과 내용(center에는 없음)",
      },
    ],
    code: `import { Alert, FocusPage, PlainFrame } from "kriedombu-ui"

<PlainFrame>
  <FocusPage
    header={{ title: "로그인", description: "관리자 계정으로 들어갑니다." }}
    top={logo}
    notice={
      failed && (
        <Alert tone="danger" live="alert" title="메일이나 비밀번호가 맞지 않습니다" />
      )
    }
  >
    {loginForm}
  </FocusPage>
</PlainFrame>`,
  },
}
