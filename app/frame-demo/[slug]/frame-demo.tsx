"use client"

// 셸 템플릿 셋의 데모 — SiteFrame(웹) · AdminFrame(어드민) · PlainFrame(셸 없음). 본문은 페이지 템플릿 하나(OverviewPage · FocusPage)
// ?shell= — 웹 셸 슬롯(결정 161 G1 — 없으면 모두 · bare 꼭 받는 것만 · long 긴 본문) · 어드민 사용자 메뉴(G2 — 없으면 user.items · bare 사람만)
// ?current= — 어드민 지금 위치를 앱이 정함(G2 current) · 접힘 기억은 쿠키(서버 page.tsx가 읽음 · onRailChange가 적음 — 앱이 맡음)
// ?bottom= · ?body= — 하단 고정 바 사례(결정 161 G14 · check:layout 10): 화면 높이 템플릿(FocusPage · 오류 페이지 · 목록 옆 상세 800+) 옆에
//   StickyBar(bar) · 앱 바 + 저장 바(two — 스택). 짧은 페이지가 바 높이만큼 헛 스크롤되거나 영역 아래 끝이 바에 가리면 실패
import { useEffect, useRef } from "react"
import {
  BarChart3,
  ClipboardList,
  Home,
  Package,
  ShoppingCart,
  User,
} from "lucide-react"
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
      header={{ title, description: "본문 슬롯 — 페이지 템플릿 하나를 둡니다" }}
    >
      <Panel title="첫 패널" headingLevel={2} data-testid="body-panel">
        <p>템플릿은 영역(헤더 · 메뉴 · 본문 · 바닥)과 그 순서만 정합니다.</p>
      </Panel>
    </OverviewPage>
  )
}

/** 앱의 하단 고정 바(어드민 검토 바 형태 — 40) — 높이를 --kui-bottom-h에 적기만 한다(114 usePageVar · G14) */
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
      검토 바(앱) — 화면 아래 고정
    </div>
  )
}

/** 하단 고정 바 — bar는 담기 바 하나, two는 앱 바 위에 저장 바, app은 앱 바 하나 */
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

/** 목록 옆 상세의 행 — 영역보다 길게(목록 영역이 따로 스크롤) */
const APPLICATIONS = Array.from({ length: 30 }, (_, i) => ({
  id: `AP-${String(i + 1).padStart(3, "0")}`,
  title: `신청서 ${i + 1}`,
}))

/** 목록 옆 상세(800부터 화면 높이 템플릿 · 영역마다 따로 스크롤) — 머리 액션(보조 셋 — 좁으면 「더보기」 하나)이 셸 안에서도 접히는지 */
function ListDetail() {
  return (
    <ListDetailPage
      data-testid="list-detail"
      header={{ title: "신청서", meta: `전체 ${APPLICATIONS.length}건` }}
      primaryAction={{
        label: "신청서 등록",
        href: HERE("admin-frame", "?at=new"),
      }}
      secondaryActions={[
        { label: "내보내기", onPress: () => {} },
        { label: "일괄 승인", onPress: () => {} },
        { label: "보관함", href: HERE("admin-frame", "?at=archive") },
      ]}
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

/** 웹 셸 본문 사례(결정 161 G4) — hero: 첫 화면 밴드(글 · 끝까지 닿는 그림) + 패널 · band: 밴드 헤더 상세(상위 링크 · 상태 · 번호) + 사이드 영역 */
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
  return <Body title="웹 셸 템플릿" />
}

const SETTINGS_LABEL = "보기 설정"

/** 영역 문서 메뉴(sectionNav) — 좁은 너비 드로어 안. 첫 줄이 지금 주소(?shell=settings)라 그 묶음만 펼친 채 시작한다 */
const SECTION_NAV = {
  label: "도움말",
  groups: [
    {
      label: "주문하기",
      items: [
        {
          href: HERE("site-frame", "?shell=settings"),
          label: "보기 설정 데모",
        },
        {
          href: HERE("site-frame", "?shell=settings&at=order"),
          label: "주문 방법",
        },
      ],
    },
    {
      label: "배송 · 반품",
      items: [
        {
          href: HERE("site-frame", "?shell=settings&at=ship"),
          label: "배송 기간",
        },
        {
          href: HERE("site-frame", "?shell=settings&at=return"),
          label: "반품 신청",
        },
      ],
    },
  ],
}

/** 웹 셸 슬롯(결정 161 G1) — 판정한 슬롯 모두. 로그아웃은 press(onPress — 데모는 주소만 바꿈) */
/** 보기 설정 슬롯 데모(shell=settings · 결정 214) — 선택지 링크는 그 값만 바꾼 이 데모 주소 */
// 색 점은 시드(app/_themes/seeds.json)의 값 — 데모라 여섯만
const SET_THEMES = [
  ["default", "기본", "#5d811e"],
  ["teal", "청록", "#0a7376"],
  ["red", "빨강", "#e5484d"],
  ["amber", "호박", "#ffc53d"],
  ["violet", "보라", "#6e56cf"],
  ["slate", "잉크 색", "#202020"],
] as const
function siteSettings(set: FrameQuery["set"] = {}) {
  const cur = {
    theme: set.theme ?? "default",
    density: set.density ?? "regular",
    radius: set.radius ?? "base",
  }
  const href = (k: keyof typeof cur, v: string) => {
    const p = new URLSearchParams({ shell: "settings" })
    for (const [kk, vv] of Object.entries({ ...cur, [k]: v }))
      if (vv !== { theme: "default", density: "regular", radius: "base" }[kk])
        p.set(kk, vv)
    return HERE("site-frame", `?${p}`)
  }
  const opt = (k: keyof typeof cur, v: string, label: string) => ({
    label,
    href: href(k, v),
    isCurrent: cur[k] === v,
  })
  return {
    label: SETTINGS_LABEL,
    description: "본문 미리보기에만 닿습니다. 헤더 · 푸터는 그대로입니다.",
    groups: [
      {
        label: "테마",
        description: "강조 · 바탕 · 글 · 선의 색을 바꿉니다.",
        options: SET_THEMES.map(([v, label, swatch]) => ({
          ...opt("theme", v, label),
          swatch,
        })),
      },
      {
        label: "밀도",
        description: "컨트롤 높이 · 글 크기 · 안쪽 여백을 함께 바꿉니다.",
        options: [
          opt("density", "compact", "촘촘"),
          opt("density", "regular", "보통"),
          opt("density", "roomy", "넉넉"),
        ],
        detail: "높이 32 · 40 · 48",
      },
      {
        label: "radius",
        description: "버튼 · 입력 · 카드의 radius를 바꿉니다.",
        options: [opt("radius", "base", "기본"), opt("radius", "up", "크게")],
      },
    ],
    reset: { label: "기본값으로", href: HERE("site-frame", "?shell=settings") },
    note: "라이트 · 다크는 헤더의 모드 버튼입니다.",
  }
}

/** ?open= — 하이드레이션 뒤 그 버튼을 눌러 연 채로(이 주소를 직접 열어 그림을 찍을 때 · 슬롯 API에 열림 속성을 더하지 않으려고) */
function OpenOnLoad({ open }: { open?: FrameQuery["open"] }) {
  useEffect(() => {
    // iframe 안(컴포넌트 페이지)에서는 열지 않는다 — 열면 포커스가 iframe으로 옮겨 페이지를 연 사람의 포커스를 빼앗는다
    if (!open || window.self !== window.top) return
    // 컴포넌트 안쪽 표지가 아니라 버튼의 접근 가능한 이름(앱이 넘긴 라벨 · 패키지 문구)으로 찾는다
    const name = open === "settings" ? SETTINGS_LABEL : "메뉴 열기"
    document
      .querySelector<HTMLElement>(`header button[aria-label="${name}"]`)
      ?.click()
  }, [open])
  return null
}

/** 아래 내비게이션 바(shell=bottom — 123 BottomNav) — 항목 다섯 · 장바구니에 수. 첫 줄이 지금 주소라 홈이 지금 위치 */
const BOTTOM_NAV = {
  label: "주요 메뉴",
  items: [
    { href: HERE("site-frame", "?shell=bottom"), label: "홈", icon: Home },
    {
      href: HERE("site-frame", "?shell=bottom&at=items"),
      label: "상품",
      icon: Package,
    },
    {
      href: HERE("site-frame", "?shell=bottom&at=cart"),
      label: "장바구니",
      icon: ShoppingCart,
      count: 3,
    },
    {
      href: HERE("site-frame", "?shell=bottom&at=orders"),
      label: "주문",
      icon: ClipboardList,
    },
    {
      href: HERE("site-frame", "?shell=bottom&at=me"),
      label: "내 정보",
      icon: User,
    },
  ],
}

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
    description: "데모 상점 구매 담당",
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

/** 길게 — 내리면 위 밴드가 사라지고 헤더가 붙는지(G1-6) · 어드민은 문서가 내려가는 쪽(결함 F7 — 붙은 사이드바 · 상단 바 안 포커스) */
function LongBody({
  title = "웹 셸 템플릿",
  count = 8,
}: {
  title?: string
  count?: number
}) {
  return (
    <OverviewPage
      width="full"
      header={{ title, description: "본문을 길게 둔 데모입니다" }}
    >
      {Array.from({ length: count }, (_, i) => (
        <Panel
          key={i}
          title={`패널 ${i + 1}`}
          headingLevel={2}
          data-testid={i ? undefined : "body-panel"}
        >
          <p>템플릿은 영역과 그 순서만 정합니다.</p>
        </Panel>
      ))}
    </OverviewPage>
  )
}

/** 어드민 사용자 메뉴(결정 161 G2) — 두 그룹(내 계정 / 로그아웃). 데모에는 세션이 없어 로그아웃은 주소만 바꾼다 */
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

/** 접힘을 이 데모 주소의 쿠키에 적는다(앱이 맡음 — 한 해 · SameSite=Lax는 데모가 고른 값) */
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
    const all =
      q.shell !== "bare" && q.shell !== "settings" && q.shell !== "bottom"
    return (
      <NextNavLocation>
        <SiteFrame
          data-testid="frame"
          brand={{ name: "데모 상점", href: HERE("site-frame") }}
          nav={[
            { href: HERE("site-frame"), label: "상품" },
            { href: HERE("site-frame", "?at=order"), label: "주문서" },
            { href: HERE("site-frame", "?at=help"), label: "도움말" },
          ]}
          navTitle="데모 상점"
          tools={[
            {
              href: HERE("site-frame", "?at=cart"),
              label: "장바구니",
              icon: <ShoppingCart />,
              count: 3,
            },
          ]}
          {...(all && { ...SITE_ALL, account: siteAccount() })}
          {...(q.shell === "settings" && {
            settings: siteSettings(q.set),
            sectionNav: SECTION_NAV,
          })}
          {...(q.shell === "bottom" && {
            navWideFrom: 768,
            bottomNav: BOTTOM_NAV,
          })}
          footer={{
            lines: ["데모 상점", "사업자 정보 데모 줄"],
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
          {q.shell === "long" || q.shell === "bottom" ? (
            <LongBody />
          ) : (
            <SiteBody q={q} />
          )}
          <OpenOnLoad open={q.open} />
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
            brand={{ name: "데모 관리" }}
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
              <LongBody title="어드민 셸 템플릿" count={16} />
            ) : (
              <Body title="어드민 셸 템플릿" />
            )}
            <Bottom q={q} />
          </AdminFrame>
        </Scope>
      </NextNavLocation>
    )
  const footer = q.body?.startsWith("footer")
  return (
    <PlainFrame
      data-testid="frame"
      footer={
        footer
          ? {
              "data-testid": "plain-footer",
              children: "데모 상점 · 고객센터 1588-0000",
              strip: {
                label: "데모 안내",
                text: "체험판입니다 — 입력한 값은 저장되지 않습니다",
                shortText: "체험판 — 저장되지 않습니다",
              },
            }
          : undefined
      }
    >
      {q.body === "footer-long" ? (
        <FocusPage header={{ title: "긴 안내" }}>
          {Array.from({ length: 24 }, (_, i) => (
            <p key={i}>
              안내 {i + 1} — 바닥은 내용 뒤에 섭니다. 내용이 화면보다 길면
              내려야 바닥이 보입니다.
            </p>
          ))}
        </FocusPage>
      ) : q.body === "error" || q.body === "footer-error" ? (
        <ErrorState
          variant="page"
          code={404}
          actions={
            <TextLink href={HERE("plain-frame")}>템플릿 데모로</TextLink>
          }
        />
      ) : (
        <FocusPage header={{ title: "셸 없는 템플릿" }}>
          <p>로그인 · 안내 한 페이지처럼 헤더 · 사이드바 없이 한 가지 일만.</p>
          <TextLink href={HERE("site-frame")}>웹 셸 템플릿 보기</TextLink>
        </FocusPage>
      )}
      <Bottom q={q} />
    </PlainFrame>
  )
}
