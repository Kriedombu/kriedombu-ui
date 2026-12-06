"use client"

// G3 페이지 틀 행동 · 머리 후보(docs/빈틈-G-조사.md G3 절 「판정 항목과 그리는 법」) — 후보 A(닫힌 꼴 — 행동 자료에 아이콘 · 위험 · 메뉴 갈래 ·
// 넘침을 틀이 접음 · 배지 아이콘 · 머리 글줄 끊기)가 틀에서 그릴 모양을 지금 부품으로 늘어놓은 것. 구현이 아니다.
// 지금 틀 머리 자료는 메뉴 · 아이콘 · 위험 · 배지 아이콘을 받지 않아, 틀은 머리 없이 두고 첫 자식으로 PageHead(자리가 모두 ReactNode)를 놓는다 — 잎 탈출과 같은 꼴.
// 질의(모르는 값은 첫 값 = 권고):
//   screen=detail|list · cand=a|now(now는 지금 틀 자료 그대로 — 비교용) · icon=start|end|none(판정 1) · iconOn=all|primary(판정 2) ·
//   menu=label|dots(판정 3) · danger=outline|ghost|menu(판정 4) · over=narrow|count|all(판정 5) · more=text|dots(판정 6) ·
//   meta=wrap|cut|plain(판정 7) · long=1(공백 없는 긴 이메일) · badge=icon|tone(판정 8)
// 겹쳐 뜨는 메뉴는 서버에서 열어 그리지 않는다(붙이기 속성 불일치) — 그림은 눌러서 연다
import { Fragment, type ReactNode } from "react"
import {
  ChevronDown,
  Copy,
  Ellipsis,
  Home,
  MailPlus,
  Package,
  Plus,
  Printer,
  UserCog,
  Users,
  UserX,
  type LucideIcon,
} from "lucide-react"
import {
  AdminFrame,
  Button,
  ButtonGroup,
  ButtonLink,
  DetailPage,
  IconButton,
  ListPage,
  Menu,
  PageHead,
  Panel,
  Scope,
  Split,
  StatusBadge,
  Truncate,
  Wrap,
  type MenuItem,
  type MenuSection,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import "../g3.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g3${q}`
const NAV: SideNavGroup[] = [
  {
    items: [
      { href: HERE("?at=home"), label: "대시보드", icon: <Home /> },
      { href: HERE("?screen=list"), label: "항목", icon: <Package /> },
      { href: HERE("?at=admins"), label: "관리자", icon: <Users /> },
    ],
  },
]
const USER = { name: "박운영", description: "admin@example.com" }
const EMAIL = "kim.damdang@example.com"
const LONG_EMAIL =
  "kim.damdang.operations-team-lead.seoul-head-office@example-company.co.kr"
const ROLES = ["최고 관리자", "관리자", "보기 전용"]
const noop = () => {}

const OPTS = {
  screen: ["detail", "list"],
  cand: ["a", "now"],
  icon: ["start", "end", "none"],
  iconOn: ["all", "primary"],
  menu: ["label", "dots"],
  danger: ["outline", "ghost", "menu"],
  over: ["narrow", "count", "all"],
  more: ["text", "dots"],
  meta: ["wrap", "cut", "plain"],
  badge: ["icon", "tone"],
} as const
type Opt = { [K in keyof typeof OPTS]: (typeof OPTS)[K][number] } & {
  long: boolean
}

function read(q: GapQuery): Opt {
  const o = Object.fromEntries(
    Object.entries(OPTS).map(([k, all]) => [
      k,
      (all as readonly string[]).includes(q[k] ?? "") ? q[k] : all[0],
    ])
  ) as Omit<Opt, "long">
  return { ...o, long: q.long === "1" }
}

/** 판정 1 · 2 — 이 행동이 아이콘을 받으면 글 앞(start) · 뒤(end) */
function iconAt(o: Opt, Icon: LucideIcon, isPrimary: boolean) {
  if (o.icon === "none" || (!isPrimary && o.iconOn !== "all")) return {}
  const el = <Icon size={16} aria-hidden />
  return o.icon === "end" ? { endIcon: el } : { startIcon: el }
}
/** 넘친 행동이 메뉴 항목이 될 때의 아이콘 — 줄에서 보조가 아이콘을 받을 때만 */
function menuIcon(o: Opt, Icon: LucideIcon) {
  return o.iconOn === "all" && o.icon !== "none" ? (
    <Icon size={16} />
  ) : undefined
}

/** 보조 행동 — 적은 순서(왼쪽부터). 위험은 늘 끝 */
type Sec = "role" | "copy" | "print" | "danger"
const ORDER: readonly Sec[] = ["role", "copy", "print", "danger"]

const roleItems = (): MenuItem[] =>
  ROLES.map((r, i) => ({
    id: `role-${i}`,
    label: r,
    isSelected: r === "관리자",
  }))

/** 판정 3 — 이름 붙은 메뉴 단추(역할 변경) */
function RoleMenu({ o }: { o: Opt }) {
  const lead =
    o.iconOn === "all" && o.icon === "start" ? (
      <UserCog size={16} aria-hidden />
    ) : undefined
  return (
    <Menu
      label="역할 변경"
      placement="bottom end"
      onAction={noop}
      trigger={
        o.menu === "dots" ? (
          <IconButton
            label="역할 변경"
            icon={<Ellipsis size={16} />}
            variant="outline"
          />
        ) : (
          <Button
            variant="outline"
            startIcon={lead}
            endIcon={<ChevronDown size={16} aria-hidden />}
          >
            역할 변경
          </Button>
        )
      }
      sections={[{ id: "role", selectionMode: "single", items: roleItems() }]}
    />
  )
}

/** 판정 6 — 넘친 행동을 담는 「더보기」. 섹션: 역할 변경(이름 붙은 묶음) → 나머지 → 위험(맨 아래 · 선 뒤) */
function MoreMenu({ o, hidden }: { o: Opt; hidden: readonly Sec[] }) {
  const etc: MenuItem[] = []
  if (hidden.includes("copy"))
    etc.push({ id: "copy", label: "초대 링크 복사", icon: menuIcon(o, Copy) })
  if (hidden.includes("print"))
    etc.push({ id: "print", label: "인쇄", icon: menuIcon(o, Printer) })
  const sections: MenuSection[] = [
    ...(hidden.includes("role")
      ? [
          {
            id: "role",
            label: "역할 변경",
            selectionMode: "single" as const,
            items: roleItems(),
          },
        ]
      : []),
    { id: "etc", items: etc },
    ...(hidden.includes("danger")
      ? [
          {
            id: "danger",
            items: [
              {
                id: "deactivate",
                label: "비활성화",
                tone: "danger" as const,
                icon: menuIcon(o, UserX),
              },
            ],
          },
        ]
      : []),
  ]
  return (
    <Menu
      label="더보기"
      placement="bottom end"
      onAction={noop}
      trigger={
        o.more === "dots" ? (
          <IconButton
            label="더보기"
            icon={<Ellipsis size={16} />}
            variant="outline"
          />
        ) : (
          <Button
            variant="outline"
            endIcon={<ChevronDown size={16} aria-hidden />}
          >
            더보기
          </Button>
        )
      }
      sections={sections}
    />
  )
}

function SecButton({ o, s }: { o: Opt; s: Sec }) {
  if (s === "role") return <RoleMenu o={o} />
  if (s === "copy")
    return (
      <Button variant="outline" onPress={noop} {...iconAt(o, Copy, false)}>
        초대 링크 복사
      </Button>
    )
  // 지금 PrintButton은 인쇄 그림이 글 앞에 박혀 있어 판정 1 · 2를 따르지 못한다 — 후보 줄에서는 같은 단추를 줄 규칙대로 흉내
  if (s === "print")
    return (
      <Button variant="outline" onPress={noop} {...iconAt(o, Printer, false)}>
        인쇄
      </Button>
    )
  // 판정 4 — 테두리 + 위험 글 · 글 단추 + 위험 글
  return (
    <Button
      variant={o.danger === "ghost" ? "ghost" : "outline"}
      tone="danger"
      onPress={noop}
      {...iconAt(o, UserX, false)}
    >
      비활성화
    </Button>
  )
}

/** 한 행동 줄 — 보조(왼쪽) → 더보기 → 주(오른쪽 끝 · 규칙 12) */
function Row({
  o,
  visible,
  hidden,
}: {
  o: Opt
  visible: readonly Sec[]
  hidden: readonly Sec[]
}) {
  return (
    <ButtonGroup>
      {visible.map((s) => (
        <Fragment key={s}>
          <SecButton o={o} s={s} />
        </Fragment>
      ))}
      {hidden.length > 0 && <MoreMenu key="more" o={o} hidden={hidden} />}
      <Button key="primary" onPress={noop} {...iconAt(o, MailPlus, true)}>
        초대 다시 보내기
      </Button>
    </ButtonGroup>
  )
}

/** 판정 5 — all 다 보임 · count 주 1 + 보조 2 · narrow count + 부모 480 아래 보조를 모두 더보기로 */
function DetailActions({ o }: { o: Opt }) {
  if (o.over === "all") {
    const hidden = ORDER.filter((s) => s === "danger" && o.danger === "menu")
    return (
      <Row
        o={o}
        visible={ORDER.filter((s) => !hidden.includes(s))}
        hidden={hidden}
      />
    )
  }
  const wide = <Row o={o} visible={ORDER.slice(0, 2)} hidden={ORDER.slice(2)} />
  if (o.over === "count") return wide
  return (
    <>
      <div className="demo-gap-g3-wide">{wide}</div>
      <div className="demo-gap-g3-narrow">
        <Row o={o} visible={[]} hidden={ORDER} />
      </div>
    </>
  )
}

function DetailBody() {
  return (
    <Split layout="aside" asideWidth={320}>
      <Panel title="기본 정보" headingLevel={2}>
        <p>초대 메일을 보냈지만 아직 수락하지 않은 관리자입니다.</p>
      </Panel>
      <Panel title="활동" headingLevel={2}>
        <p>초대 메일을 두 번 보냈습니다.</p>
      </Panel>
    </Split>
  )
}

function Detail({ o }: { o: Opt }) {
  const text = `${o.long ? LONG_EMAIL : EMAIL} · #A-1001`
  if (o.cand === "now")
    return (
      <DetailPage
        width="full"
        header={{
          title: "김담당",
          badge: { tone: "info", label: "초대 대기" },
          meta: text,
        }}
        primaryAction={{ label: "초대 다시 보내기", onPress: noop }}
        secondaryActions={[
          { label: "초대 링크 복사", onPress: noop },
          { print: true },
          { label: "비활성화", onPress: noop },
        ]}
        aside={
          <Panel title="활동" headingLevel={2}>
            <p>초대 메일을 두 번 보냈습니다.</p>
          </Panel>
        }
      >
        <Panel title="기본 정보" headingLevel={2}>
          <p>초대 메일을 보냈지만 아직 수락하지 않은 관리자입니다.</p>
        </Panel>
      </DetailPage>
    )
  // 판정 7 — wrap은 공통안(.kui-page-sub에 kui-wrap 값)의 흉내 · cut 한 줄 자름 · plain 글 그대로(지금)
  const meta: ReactNode =
    o.meta === "wrap" ? (
      <Wrap>{text}</Wrap>
    ) : o.meta === "cut" ? (
      <Truncate>{text}</Truncate>
    ) : (
      text
    )
  return (
    <DetailPage width="full">
      <PageHead
        title="김담당"
        badge={
          <StatusBadge
            tone="info"
            icon={o.badge === "icon" ? MailPlus : undefined}
          >
            초대 대기
          </StatusBadge>
        }
        meta={meta}
        actions={<DetailActions o={o} />}
      />
      <DetailBody />
    </DetailPage>
  )
}

function List({ o }: { o: Opt }) {
  const header = {
    title: "항목",
    description: "등록한 항목을 확인하고 관리합니다",
    meta: "전체 128건",
  }
  const body = (
    <Panel title="항목 목록" headingLevel={2}>
      <p>목록 본문 자리입니다.</p>
    </Panel>
  )
  if (o.cand === "now")
    return (
      <ListPage
        width="full"
        header={header}
        primaryAction={{ label: "등록", href: HERE("?screen=list&at=new") }}
      >
        {body}
      </ListPage>
    )
  return (
    <ListPage width="full">
      <PageHead
        {...header}
        actions={
          <ButtonLink
            href={HERE("?screen=list&at=new")}
            {...iconAt(o, Plus, true)}
          >
            등록
          </ButtonLink>
        }
      />
      {body}
    </ListPage>
  )
}

export function G3({ q }: { q: GapQuery }) {
  const o = read(q)
  const isList = o.screen === "list"
  return (
    <NextNavLocation>
      <Scope theme="admin" radius="base">
        <AdminFrame
          data-testid="frame"
          brand={{ name: "견본 관리" }}
          nav={NAV}
          user={USER}
          crumbs={
            isList
              ? [{ label: "홈", href: HERE("?at=home") }, { label: "항목" }]
              : [
                  { label: "홈", href: HERE("?at=home") },
                  { label: "관리자", href: HERE("?at=admins") },
                  { label: "김담당" },
                ]
          }
        >
          {isList ? <List o={o} /> : <Detail o={o} />}
        </AdminFrame>
      </Scope>
    </NextNavLocation>
  )
}
