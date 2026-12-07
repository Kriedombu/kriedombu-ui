"use client"

// 셸 틀 셋의 견본 — SiteFrame(웹) · AdminFrame(어드민) · PlainFrame(셸 없음). 본문은 페이지 틀 하나(OverviewPage · FocusPage)
// ?shell= — 웹 셸 자리(결정 161 G1 — 없으면 모두 · bare 꼭 받는 것만 · long 긴 본문) · 어드민 사용자 메뉴(G2 — 없으면 user.items · bare 사람만)
// ?current= — 어드민 지금 위치를 앱이 정함(G2 current) · 접힘 기억은 쿠키(서버 page.tsx가 읽음 · onRailChange가 적음 — 앱 몫)
// ?bottom= · ?body= — 아래 고정 막대 사례(결정 161 G14 · check:layout 10): 화면 높이 틀(FocusPage · 오류 쪽 · 목록 옆 상세 800+) 옆에
//   StickyBar(bar) · 앱 막대 + 저장 막대(two — 쌓음). 짧은 쪽이 막대 높이만큼 헛 스크롤되거나 칸 아래 끝이 막대에 가리면 빨강
import { useRef } from "react"
import { BarChart3, Home, Package, ShoppingCart } from "lucide-react"
import {
  AdminFrame,
  Button,
  DetailList,
  DetailPage,
  ErrorState,
  FocusPage,
  List,
  ListDetailPage,
  ListRow,
  OverviewPage,
  Panel,
  PlainFrame,
  Scope,
  SiteFrame,
  StickyBar,
  TextLink,
  usePageVar,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import { FRAME_RAIL_COOKIE, type FrameQuery, type FrameSlug } from "./slugs"

const HERE = (s: FrameSlug, q = "") => `/frame-demo/${s}${q}`

const ADMIN_NAV: SideNavGroup[] = [
  {
    items: [{ href: HERE("admin-frame"), label: "대시보드", icon: <Home /> }],
  },
  {
    title: "주문과 거래",
    items: [
      {
        href: HERE("admin-frame", "?at=orders"),
        label: "주문",
        icon: <ShoppingCart />,
      },
      {
        href: HERE("admin-frame", "?at=products"),
        label: "상품",
        icon: <Package />,
      },
    ],
  },
  {
    title: "운영",
    items: [
      {
        href: HERE("admin-frame", "?at=reports"),
        label: "보고서",
        icon: <BarChart3 />,
      },
    ],
  },
]

function Body({ title }: { title: string }) {
  return (
    <OverviewPage
      width="full"
      header={{ title, description: "본문 자리 — 페이지 틀 하나를 둡니다" }}
    >
      <Panel title="첫 판" headingLevel={2} data-testid="body-panel">
        <p>틀은 영역(머리 · 메뉴 · 본문 · 바닥)과 그 순서만 정합니다.</p>
      </Panel>
    </OverviewPage>
  )
}

/** 앱의 아래 고정 막대(어드민 검토 막대 꼴 — 40) — 높이를 --kui-bottom-h에 적기만 한다(114 usePageVar · G14) */
function AppBar() {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-bottom-h", ref)
  return (
    <div
      ref={ref}
      data-testid="app-bar"
      data-print-hide=""
      style={{
        position: "fixed",
        insetInline: 0,
        bottom: 0,
        zIndex: 30,
        display: "flex",
        alignItems: "center",
        height: 40,
        paddingInline: 16,
        borderTop: "1px solid var(--border)",
        background: "var(--surface)",
      }}
    >
      검토 막대(앱) — 화면 아래 고정
    </div>
  )
}

/** 아래 고정 막대 — bar는 담기 막대 하나, two는 앱 막대 위에 저장 막대, app은 앱 막대 하나 */
function Bottom({ q }: { q: FrameQuery }) {
  if (!q.bottom) return null
  if (q.bottom === "app") return <AppBar />
  if (q.bottom === "bar")
    return (
      <StickyBar data-testid="bar" summaryLabel="고른 상품" summaryValue="3개">
        <Button>견적 요청</Button>
      </StickyBar>
    )
  return (
    <>
      <StickyBar data-testid="bar" changed={2}>
        <Button variant="outline">취소</Button>
        <Button>저장</Button>
      </StickyBar>
      <AppBar />
    </>
  )
}

/** 목록 옆 상세의 줄 — 칸보다 길게(목록 칸이 따로 스크롤) */
const APPLICATIONS = Array.from({ length: 30 }, (_, i) => ({
  id: `AP-${String(i + 1).padStart(3, "0")}`,
  title: `신청서 ${i + 1}`,
}))

/** 목록 옆 상세(800부터 화면 높이 틀 · 칸마다 따로 스크롤) */
function ListDetail() {
  return (
    <ListDetailPage
      data-testid="list-detail"
      header={{ title: "신청서", meta: `전체 ${APPLICATIONS.length}건` }}
      list={{
        label: "신청서 목록",
        children: (
          <List label="신청서" variant="flush">
            {APPLICATIONS.map((a) => (
              <ListRow key={a.id} title={a.title} meta={a.id} />
            ))}
          </List>
        ),
      }}
      detail={{
        label: "신청서 상세",
        children: (
          <Panel title="AP-001" headingLevel={2}>
            <DetailList
              items={[
                { label: "거래처", value: "온누리상사" },
                { label: "담당", value: "김담당" },
              ]}
            />
          </Panel>
        ),
      }}
    />
  )
}

/** 웹 셸 본문 사례(결정 161 G4) — hero: 첫 화면 띠(글 · 끝까지 닿는 그림) + 판 · band: 띠 머리 상세(상위 링크 · 상태 · 번호) + 옆칸 */
function SiteBody({ q }: { q: FrameQuery }) {
  if (q.body === "hero")
    return (
      <OverviewPage
        hero={{
          "data-testid": "hero",
          title: ["필요한 상품을 찾아", "바로 견적을 요청하세요"],
          text: "상세 화면에서 수량과 배송지를 선택하면 지금 받을 수 있는지 먼저 알려 드립니다.",
          primaryAction: {
            label: "상품 보기",
            href: HERE("site-frame", "?at=items"),
          },
          secondaryAction: {
            label: "견적 요청",
            href: HERE("site-frame", "?at=quote"),
          },
          media: { src: null, alt: "" },
        }}
      >
        <Panel
          title="새로 들어온 상품"
          headingLevel={2}
          data-testid="body-panel"
        >
          <p>이번 주에 들어온 상품 12개입니다.</p>
        </Panel>
      </OverviewPage>
    )
  if (q.body === "band")
    return (
      <DetailPage
        header={{
          title: "겨울 담요 세트",
          band: true,
          parentLink: { href: HERE("site-frame"), label: "상품 목록" },
          badge: { tone: "success", label: "판매 중" },
          description: "극세사 담요 두 장과 베개 덮개 한 쌍",
          meta: "상품 번호 A-1024",
        }}
        aside={
          <Panel title="견적 요약" headingLevel={2}>
            <p>수량을 선택하면 견적 금액이 나옵니다.</p>
          </Panel>
        }
      >
        <Panel title="상품 설명" headingLevel={2} data-testid="body-panel">
          <p>두 장 모두 세탁기로 빨 수 있습니다.</p>
        </Panel>
      </DetailPage>
    )
  return <Body title="웹 셸 틀" />
}

/** 웹 셸 자리(결정 161 G1) — 판정한 자리 모두. 로그아웃은 누름(onPress — 견본은 주소만 바꿈) */
const SITE_ALL = {
  search: {
    action: HERE("site-frame"),
    label: "상품 검색",
    placeholder: "상품 이름 · 코드",
  },
  action: { label: "견적 요청", href: HERE("site-frame", "?at=quote") },
  top: {
    label: "사이트 안내",
    text: "체험판입니다 — 주문은 실제로 접수되지 않습니다",
    shortText: "체험판 — 주문은 접수되지 않습니다",
    action: { label: "자세히", href: HERE("site-frame", "?at=trial") },
  },
} as const

function siteAccount() {
  return {
    name: "김담당",
    description: "견본 상점 구매 담당",
    items: [
      [
        { label: "내 계정", href: HERE("site-frame", "?at=me") },
        { label: "주문 내역", href: HERE("site-frame", "?at=orders") },
      ],
      [
        {
          label: "로그아웃",
          onPress: () => history.replaceState(null, "", "?at=logout"),
        },
      ],
    ],
  }
}

/** 길게 — 내리면 위 띠가 사라지고 머리글이 붙는지(G1-6) · 어드민은 문서가 내려가는 쪽(결함 F7 — 붙은 옆 막대 · 상단바 안 초점) */
function LongBody({
  title = "웹 셸 틀",
  count = 8,
}: {
  title?: string
  count?: number
}) {
  return (
    <OverviewPage
      width="full"
      header={{ title, description: "본문을 길게 둔 견본입니다" }}
    >
      {Array.from({ length: count }, (_, i) => (
        <Panel
          key={i}
          title={`판 ${i + 1}`}
          headingLevel={2}
          data-testid={i ? undefined : "body-panel"}
        >
          <p>틀은 영역과 그 순서만 정합니다.</p>
        </Panel>
      ))}
    </OverviewPage>
  )
}

/** 어드민 사용자 메뉴(결정 161 G2) — 두 묶음(내 계정 / 로그아웃). 견본에는 세션이 없어 로그아웃은 주소만 바꾼다 */
const ADMIN_USER = {
  name: "김담당",
  description: "관리자",
  items: [
    [{ label: "내 계정", href: HERE("admin-frame", "?at=me") }],
    [
      {
        label: "로그아웃",
        onPress: () => history.replaceState(null, "", "?at=logout"),
      },
    ],
  ],
}

/** 접힘을 이 견본 주소의 쿠키에 적는다(앱 몫 — 한 해 · SameSite=Lax는 견본이 고른 값) */
const rememberRail = (rail: boolean) => {
  document.cookie = `${FRAME_RAIL_COOKIE}=${rail ? "rail" : "open"}; path=${HERE("admin-frame")}; max-age=31536000; samesite=lax`
}

export function FrameDemo({
  slug,
  q,
  rail = false,
}: {
  slug: FrameSlug
  q: FrameQuery
  /** admin-frame 첫 접힘(서버가 쿠키에서 읽음) */
  rail?: boolean
}) {
  if (slug === "site-frame") {
    const all = q.shell !== "bare"
    return (
      <NextNavLocation>
        <SiteFrame
          data-testid="frame"
          brand={{ name: "견본 상점", href: HERE("site-frame") }}
          nav={[
            { href: HERE("site-frame"), label: "상품" },
            { href: HERE("site-frame", "?at=order"), label: "주문서" },
            { href: HERE("site-frame", "?at=help"), label: "도움말" },
          ]}
          navTitle="견본 상점"
          tools={[
            {
              href: HERE("site-frame", "?at=cart"),
              label: "장바구니",
              icon: <ShoppingCart />,
              count: 3,
            },
          ]}
          {...(all && { ...SITE_ALL, account: siteAccount() })}
          footer={{
            lines: ["견본 상점", "사업자 정보 견본 줄"],
            links: [
              { href: HERE("site-frame", "?at=terms"), label: "이용약관" },
            ],
            ...(all && {
              logo: true,
              groups: [
                {
                  title: "쇼핑",
                  links: [
                    { href: HERE("site-frame"), label: "상품" },
                    {
                      href: HERE("site-frame", "?at=quote"),
                      label: "견적 요청",
                    },
                  ],
                },
                {
                  title: "고객 지원",
                  links: [
                    { href: HERE("site-frame", "?at=help"), label: "도움말" },
                    { href: HERE("site-frame", "?at=ask"), label: "문의" },
                  ],
                },
              ],
            }),
          }}
        >
          {q.shell === "long" ? <LongBody /> : <SiteBody q={q} />}
        </SiteFrame>
      </NextNavLocation>
    )
  }
  if (slug === "admin-frame")
    return (
      <NextNavLocation>
        <Scope theme="admin" radius="base">
          <AdminFrame
            data-testid="frame"
            brand={{ name: "견본 관리" }}
            nav={ADMIN_NAV}
            user={
              q.shell === "bare"
                ? { name: "김담당", description: "관리자" }
                : ADMIN_USER
            }
            defaultIsRail={rail}
            onRailChange={rememberRail}
            current={
              q.current ? HERE("admin-frame", `?at=${q.current}`) : undefined
            }
            crumbs={[
              { label: "홈", href: HERE("admin-frame") },
              { label: "대시보드" },
            ]}
          >
            {q.body === "list-detail" ? (
              <ListDetail />
            ) : q.shell === "long" ? (
              <LongBody title="어드민 셸 틀" count={16} />
            ) : (
              <Body title="어드민 셸 틀" />
            )}
            <Bottom q={q} />
          </AdminFrame>
        </Scope>
      </NextNavLocation>
    )
  return (
    <PlainFrame data-testid="frame">
      {q.body === "error" ? (
        <ErrorState
          variant="page"
          code={404}
          actions={<TextLink href={HERE("plain-frame")}>틀 견본으로</TextLink>}
        />
      ) : (
        <FocusPage>
          <h1 style={{ margin: 0 }}>셸 없는 틀</h1>
          <Panel as="div" data-testid="body-panel">
            <p>로그인 · 안내 한 장처럼 머리글 · 옆 막대 없이 한 가지 일만.</p>
            <TextLink href={HERE("site-frame")}>웹 셸 틀 보기</TextLink>
          </Panel>
        </FocusPage>
      )}
      <Bottom q={q} />
    </PlainFrame>
  )
}
