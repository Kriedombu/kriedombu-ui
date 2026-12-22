// 사용법 — 이동(75-82 · 120 · 123) · 원문 docs/명세/60-이동-글.md
import type { Usage } from "../usage.ts"

export const NAV: Record<string, Usage> = {
  "text-link": {
    when: "글 안이나 패널 · 표 · 얼럿 안에서 다른 곳으로 가는 글",
    avoid: "일을 시키면 Button · 버튼 모양 링크는 ButtonLink",
    props: [
      { name: "href", of: "TextLink", note: "갈 주소(안쪽은 앱의 이동)" },
      { name: "isExternal", of: "TextLink", note: "바깥 사이트 — 새 탭 표시" },
      {
        name: "isStandalone",
        of: "TextLink",
        note: "글 밖에 혼자 선 링크 — 눌리는 높이 24",
      },
      {
        name: "tone",
        of: "TextLink",
        note: "link(기본 · 링크 색) · inherit(둘레 글 색)",
      },
    ],
    code: `import { TextLink } from "kriedombu-ui"

<p>
  자세한 내용은 <TextLink href="/terms">이용 약관</TextLink>을 확인해 주세요.
</p>`,
  },
  breadcrumb: {
    when: "지금 화면이 어디 아래인지 보일 때 — bar(어드민 상단 바 안) · page(웹 본문 위)",
    avoid: "같은 목록의 이전 · 다음은 PrevNext · 앞 화면으로는 BackButton",
    props: [
      {
        name: "items",
        of: "Breadcrumb",
        note: "{ label, href? } — 첫 항목 「홈」 · 마지막은 href 없이",
      },
      { name: "placement", of: "Breadcrumb", note: "page · bar" },
      {
        name: "lastMax",
        of: "Breadcrumb",
        note: "마지막 항목 최대 글자 — 넘치면 말줄임",
      },
      {
        name: "label",
        of: "SetCrumb",
        note: "화면이 상단 바(bar) 마지막 항목 글을 알릴 때",
      },
      {
        name: "parentHref",
        of: "SetCrumb",
        note: "바로 위 항목(상위 화면) 주소 — 온 목록의 조건을 복원할 때",
      },
    ],
    code: `import { Breadcrumb } from "kriedombu-ui"

<Breadcrumb items={[{ label: "홈", href: "/" }, { label: "주문", href: "/orders" }, { label: "주문 상세" }]} />`,
  },
  tabs: {
    when: "같은 위치의 내용을 바꿔 보일 때",
    avoid:
      "주소가 다른 화면으로 가면 StatusTabs · 상품 상세 아래 내용은 Disclosure · 값 선택은 SegmentedControl",
    props: [
      {
        name: "items",
        of: "Tabs",
        note: "{ id, label, content } — 탭과 그 내용",
      },
      { name: "label", of: "Tabs", note: "그룹 이름" },
      { name: "variant", of: "Tabs", note: "box · underline" },
      { name: "selectedKey", of: "Tabs", note: "보이는 탭(제어됨)" },
    ],
    code: `import { Tabs } from "kriedombu-ui"

<Tabs label="거래처 정보" items={[{ id: "info", label: "기본 정보", content: info }, { id: "memo", label: "메모", content: memo }]} />`,
  },
  "anchor-nav": {
    when: "긴 화면에서 섹션으로 내려갈 때",
    avoid: "화면을 옮기면 링크 · 내용을 바꿔 보이면 Tabs",
    props: [
      {
        name: "items",
        of: "AnchorNav",
        note: "{ id, label } — id는 섹션 제목의 id",
      },
      { name: "label", of: "AnchorNav", note: "이름(「상품 정보 바로가기」)" },
      {
        name: "orientation",
        of: "AnchorNav",
        note: "horizontal 가로 줄 · vertical 옆 열 목차(지금 섹션 표시)",
      },
    ],
    code: `import { AnchorNav } from "kriedombu-ui"

<AnchorNav label="상품 정보 바로가기" items={[{ id: "spec", label: "규격" }, { id: "ship", label: "배송" }]} />`,
  },
  stepper: {
    when: "여러 화면에 나뉜 일의 순서와 현재 위치",
    avoid:
      "이미 일어난 일의 기록은 Timeline · 오래 걸리는 일의 진행은 ProgressBar",
    props: [
      {
        name: "steps",
        of: "Stepper",
        note: "{ id, label, state: done · now · error · todo, href? }",
      },
      { name: "label", of: "Stepper", note: "그룹 이름" },
    ],
    propsNote: "속성이 둘뿐 — 단계마다의 상태가 steps 안에 있음",
    code: `import { Stepper } from "kriedombu-ui"

<Stepper label="가입 단계" steps={[{ id: "a", label: "약관", state: "done" }, { id: "b", label: "정보 입력", state: "now" }]} />`,
  },
  "top-nav": {
    when: "sticky 헤더와 그 안의 가로 메뉴 · 드로어 메뉴 · 수가 붙은 아이콘 링크(로고 · 메뉴 항목은 앱)",
    avoid:
      "어드민 왼쪽 사이드바는 SideNav · 드로어 안 항목은 점 표기(NavDrawer.Row) 대신 이름 NavDrawerRow로(서버 컴포넌트에서도 됨)",
    props: [
      {
        name: "shrinkAt",
        of: "StickyHeader",
        note: "얼마나 내려오면 얇아지나",
      },
      { name: "items", of: "NavLinks", note: "메뉴 — { href, label }" },
      { name: "current", of: "NavLinks", note: "지금 위치 주소" },
      { name: "count", of: "HeaderIconLink", note: "아이콘 위 수(장바구니)" },
    ],
    code: `import { NavLinks, StickyHeader } from "kriedombu-ui"

<StickyHeader>
  <NavLinks label="주 메뉴" items={menu} current={pathname} />
</StickyHeader>`,
  },
  "side-nav": {
    when: "어드민 왼쪽 사이드바 — 접기 · 펼침 · 하위 펼침 · 좁으면 드로어(모양은 대런 어드민 그대로)",
    avoid:
      "웹 헤더 메뉴는 NavLinks · NavDrawer · 점 표기(SideNav.Root)는 서버 컴포넌트에서 undefined — 이름 SideNavRoot · SideNavTrigger · SideNavRailToggle로(서버에서도 됨)",
    props: [
      {
        name: "items",
        of: "SideNav",
        note: "그룹 목록 — { title?, items: [{ href, label, icon(필수), description?, isDisabled?, children? }] } · description은 이름 아래 보조 글(설명으로 읽힘) · isDisabled는 흐린 항목(이동 0 · 포커스는 받음 — 이유는 description)",
      },
      {
        name: "isRail",
        of: "SideNav",
        note: "접힘(제어됨 — 앱이 쿠키에 저장)",
      },
      { name: "current", of: "SideNav", note: "지금 위치 주소" },
      { name: "brand", of: "SideNav", note: "로고 행 이름" },
    ],
    code: `import { Home } from "lucide-react"
import { SideNav, SideNavRoot, SideNavTrigger, type SideNavGroup } from "kriedombu-ui"

const groups: SideNavGroup[] = [{ items: [{ href: "/", label: "대시보드", icon: <Home /> }] }]
<SideNavRoot label="관리 메뉴" brand="크리돔부 관리" items={groups} current={pathname}>
  <SideNavTrigger />
  <SideNav />
</SideNavRoot>`,
  },
  footer: {
    when: "푸터의 슬롯과 랜드마크(문구 · 사업자 정보 · 링크는 앱)",
    avoid: "본문 안의 링크 줄은 TextLink 목록",
    props: [
      { name: "children", of: "Footer", note: "왼쪽 영역(상호 · 사업자 정보)" },
      { name: "links", of: "Footer", note: "아래 메뉴 — { href, label }" },
      { name: "label", of: "Footer", note: "아래 메뉴의 이름" },
    ],
    code: `import { Footer } from "kriedombu-ui"

<Footer links={[{ href: "/terms", label: "이용 약관" }]}>{company}</Footer>`,
  },
  "bottom-nav": {
    when: "휴대폰 화면 아래에 붙는 내비게이션 바 — 자주 가는 최상위 화면 셋에서 다섯(아이콘 + 이름 · 지금 위치). 셸 템플릿 SiteFrame의 bottomNav 칸으로 주고, 넓은 너비(navWideFrom부터)는 숨어 위 가로 메뉴가 대신함",
    avoid:
      "같은 페이지 안 보기 전환은 Tabs · 주소가 바뀌는 상태 칸 줄은 StatusTabs · 동작(만들기 · 보내기)을 넣지 않음 — 이동만 · 넓은 화면은 SiteFrame nav(NavLinks) · 어드민은 SideNav · 여섯 이상은 드로어 메뉴 · BottomNav를 직접 그리지 않음(kui/no-page-skeleton)",
    props: [
      { name: "label", of: "BottomNav", note: "nav 이름(「주요 메뉴」)" },
      {
        name: "items",
        of: "BottomNav",
        note: "셋에서 다섯 — { href, label, icon(아이콘 컴포넌트 — 24로 그림), count?(아이콘 위 수) }",
      },
      {
        name: "current",
        of: "BottomNav",
        note: "지금 위치 주소 — 안 주면 지금 주소로 고름",
      },
    ],
    code: `import { Home, Package, ShoppingCart, User } from "lucide-react"
import { SiteFrame } from "kriedombu-ui"

<SiteFrame
  brand={{ name: "자재몰", href: "/" }}
  nav={[{ href: "/products", label: "상품" }]}
  navTitle="자재몰"
  footer={{ lines: ["상호 · 사업자 정보"] }}
  bottomNav={{
    label: "주요 메뉴",
    items: [
      { href: "/", label: "홈", icon: Home },
      { href: "/products", label: "상품", icon: Package },
      { href: "/cart", label: "장바구니", icon: ShoppingCart, count: 3 },
      { href: "/me", label: "내 정보", icon: User },
    ],
  }}
>
  {children}
</SiteFrame>`,
  },
  "prev-next": {
    when: "같은 목록의 이전 · 다음 항목으로 옮길 때",
    avoid: "목록의 페이지는 Pagination",
    props: [
      { name: "total", of: "PrevNext", note: "항목 수" },
      { name: "value", of: "PrevNext", note: "지금 번호(제어됨)" },
      { name: "prevHref", of: "PrevNext", note: "링크 형식 — 이전 주소" },
      { name: "nextHref", of: "PrevNext", note: "링크 형식 — 다음 주소" },
    ],
    code: `import { PrevNext } from "kriedombu-ui"

<PrevNext total={12} value={3} prevHref="/orders/2" nextHref="/orders/4" />`,
  },
}
