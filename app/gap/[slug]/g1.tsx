"use client"

// G1 SiteFrame 후보(docs/빈틈-G-조사.md G1 3절) — 머리글 검색 · 주요 행동 · 계정 · 서랍 덧줄 · 위 띠 · 바닥글 로고 · 여러 열.
// 후보 A(닫힌 꼴)는 틀이 그릴 모양을 지금 부품으로 늘어놓은 것이고, C는 A + 머리글 꼴 열거형(메뉴 오른쪽 · 동그란 계정 — 잎 D-L3)
// 질의: layout=start|end · search=icon|drawer · action=nav|640 · account=link|button|avatar · top=none|outside|inside ·
//       footer=lines|logo|groups · open=menu|search|account · long=1(본문을 길게 — 스크롤 그림)
import Link from "next/link"
import { CircleDot, Search, User } from "lucide-react"
import {
  Avatar,
  Banner,
  ButtonLink,
  Button,
  Container,
  Drawer,
  Footer,
  IconButton,
  Menu,
  NavDrawer,
  NavLinks,
  OverviewPage,
  Panel,
  SearchField,
  Shell,
  StickyHeader,
  TextLink,
  ThemeToggle,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g1${q}`
const NAV = [
  { href: HERE(), label: "상품" },
  { href: HERE("?at=order"), label: "주문서" },
  { href: HERE("?at=help"), label: "도움말" },
]
const USER = { name: "김담당", detail: "견본 상점 구매 담당" }

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

type Opt = {
  layout: "start" | "end"
  search: "icon" | "drawer"
  action: "nav" | "640"
  account: "link" | "button" | "avatar"
  top: "none" | "outside" | "inside"
  footer: "lines" | "logo" | "groups"
  open?: string
  long: boolean
}

function Brand() {
  return (
    <Link href={HERE()} className="demo-gap-brand" data-slot="demo-brand">
      <CircleDot size={24} aria-hidden="true" />
      견본 상점
    </Link>
  )
}

function SearchBox() {
  return (
    <SearchField
      label="상품 검색"
      layout="inside"
      placeholder="상품 이름 · 코드"
      action={HERE()}
    />
  )
}

function Account({ o }: { o: Opt }) {
  if (o.account === "avatar")
    return (
      <Menu
        label="계정 메뉴"
        placement="bottom end"
        defaultOpen={o.open === "account"}
        trigger={
          <Button
            variant="ghost"
            aria-label={`계정 메뉴: ${USER.name}`}
            data-slot="demo-account"
          >
            <span className="demo-gap-account">
              <Avatar name={USER.name} size="md" />
              {USER.name}
            </span>
          </Button>
        }
        sections={[
          {
            id: "me",
            items: [
              { id: "me", label: "내 계정", href: HERE("?at=me") },
              { id: "orders", label: "주문 내역", href: HERE("?at=orders") },
              { id: "logout", label: "로그아웃" },
            ],
          },
        ]}
      />
    )
  if (o.account === "button")
    return (
      <ButtonLink variant="outline" href={HERE("?at=me")} startIcon={<User />}>
        {USER.name} 님
      </ButtonLink>
    )
  return (
    <TextLink href={HERE("?at=me")} isStandalone>
      {USER.name} 님
    </TextLink>
  )
}

/** 머리글 — 틀이 정하는 순서: 로고 → 메뉴 → 빈칸 → 검색 → 모드 → 행동 → 계정 → 서랍(C의 end는 로고 → 검색 → 빈칸 → 메뉴 → …) */
function Header({ o }: { o: Opt }) {
  const searchWide = (
    <span className="hidden lg:inline-flex" data-slot="demo-search">
      <span className="demo-gap-search">
        <SearchBox />
      </span>
    </span>
  )
  const searchIcon =
    o.search === "icon" ? (
      <span className="lg:hidden" data-slot="demo-search-icon">
        <Drawer
          placement="top"
          title="상품 검색"
          defaultOpen={o.open === "search"}
          trigger={
            <IconButton variant="ghost" label="상품 검색" icon={<Search />} />
          }
        >
          <SearchBox />
        </Drawer>
      </span>
    ) : null
  const actionAt =
    o.action === "640" ? "hidden sm:inline-flex" : "hidden lg:inline-flex"
  return (
    <StickyHeader>
      <Brand />
      {o.layout === "start" ? (
        <>
          <NavLinks items={NAV} />
          <span className="demo-gap-grow" />
          {searchWide}
        </>
      ) : (
        <>
          {searchWide}
          <span className="demo-gap-grow" />
          <NavLinks items={NAV} />
        </>
      )}
      {searchIcon}
      <span className="hidden lg:inline-flex">
        <ThemeToggle variant="icon" />
      </span>
      <span className={actionAt} data-slot="demo-action">
        <ButtonLink href={HERE("?at=quote")}>견적 요청</ButtonLink>
      </span>
      <span className="hidden lg:inline-flex">
        <Account o={o} />
      </span>
      <NavDrawer items={NAV} title="견본 상점" defaultOpen={o.open === "menu"}>
        {o.search === "drawer" && (
          <div className="demo-gap-drawer-search">
            <SearchBox />
          </div>
        )}
        <NavDrawer.Row href={HERE("?at=quote")}>견적 요청</NavDrawer.Row>
        <NavDrawer.Row
          href={HERE("?at=me")}
        >{`${USER.name} 님 · 내 계정`}</NavDrawer.Row>
        <ThemeToggle variant="row" />
      </NavDrawer>
    </StickyHeader>
  )
}

function Top() {
  return (
    <Banner
      variant="strip"
      aria-label="사이트 안내"
      text="체험판입니다 — 주문은 실제로 접수되지 않습니다"
      shortText="체험판 — 주문은 접수되지 않습니다"
      action={{ label: "자세히", href: HERE("?at=trial") }}
    />
  )
}

function SiteFooter({ o }: { o: Opt }) {
  const lines = ["(주)견본상점 · 대표 김견본", "사업자 등록 번호 000-00-00000"]
  return (
    <Container>
      <Footer
        links={[
          { href: HERE("?at=terms"), label: "이용약관" },
          { href: HERE("?at=privacy"), label: "개인정보 처리방침" },
        ]}
      >
        <div className="demo-gap-foot">
          {o.footer === "groups" && (
            <div className="demo-gap-groups">
              {[
                { title: "쇼핑", links: ["상품", "기획전", "견적 요청"] },
                { title: "고객 지원", links: ["도움말", "주문 조회", "문의"] },
                { title: "회사", links: ["회사 소개", "채용"] },
              ].map((g) => (
                <div key={g.title}>
                  <h2>{g.title}</h2>
                  <ul>
                    {g.links.map((l) => (
                      <li key={l}>
                        <TextLink href={HERE(`?at=${l}`)} tone="inherit">
                          {l}
                        </TextLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          {o.footer !== "lines" && (
            <span className="demo-gap-foot-logo">
              <CircleDot size={24} aria-hidden="true" />
              견본 상점
            </span>
          )}
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      </Footer>
    </Container>
  )
}

export function G1({ q }: { q: GapQuery }) {
  const o: Opt = {
    layout: pick(q.layout, ["start", "end"] as const),
    search: pick(q.search, ["icon", "drawer"] as const),
    action: pick(q.action, ["nav", "640"] as const),
    account: pick(q.account, ["link", "button", "avatar"] as const),
    top: pick(q.top, ["none", "outside", "inside"] as const),
    footer: pick(q.footer, ["lines", "logo", "groups"] as const),
    open: q.open,
    long: q.long === "1",
  }
  const header = <Header o={o} />
  return (
    <NextNavLocation>
      <Shell data-testid="frame">
        {o.top === "outside" && <Top />}
        {o.top === "inside" ? (
          <div className="demo-gap-sticky-top">
            <Top />
            {header}
          </div>
        ) : (
          header
        )}
        <main id="main" tabIndex={-1}>
          <OverviewPage
            width="full"
            header={{
              title: "상품",
              description:
                "본문 자리 — 머리글 · 바닥글 후보를 보는 페이지입니다",
            }}
          >
            <div className="demo-gap-filler">
              {Array.from({ length: o.long ? 6 : 1 }, (_, i) => (
                <Panel key={i} title={`판 ${i + 1}`} headingLevel={2}>
                  <p>틀은 영역과 그 순서만 정합니다.</p>
                </Panel>
              ))}
            </div>
          </OverviewPage>
        </main>
        <SiteFooter o={o} />
      </Shell>
    </NextNavLocation>
  )
}
