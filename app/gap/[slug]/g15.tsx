"use client"

// 빈틈 G15 판정 쪽 — FocusPage(가운데 한 장)의 페이지 제목 자리(docs/빈틈-G15-G27-조사.md G15 「판정 물음」 · 「모양 설명」).
// 지금 부품(PlainFrame · FocusPage · Panel · SectionHead · PageHead)에 이음 CSS(../g15.css)로 후보를 흉내 낸다 — 구현이 아니다(판정 뒤 틀에 넣는다).
// 흉내: 가 · 나의 「틀이 그리는 머리」는 틀에 자리가 없어 이 파일이 h1 · 설명을 그린다(견본 login-form.tsx와 같은 값 — 제목 --kui-t 700 · 설명 --kui-x 흐린 색 · 사이 --kui-k).
//       로고 줄(고리 24 · 테두리 5 · 강조색 + 이름 --kui-t 700)은 견본 LogoRing과 같은 값을 이 파일 CSS로 그린다.
// 질의(모르는 값은 첫 값):
//   cand=ga|na|da|now — G15-1 받는 꼴. ga 틀이 판까지(로고 줄 → 알림(판 밖 위) → 판[h1 · 설명] → 폼) · na 머리만 틀(h1 · 설명이 한 열 맨 위 판 밖 → 로고 줄 → 판)
//        · da 지금 공인 길(판 안 SectionHead level 1 — 황금 · 어드민) · now 견본 지금(판 안 폼 속 날 h1 · 알림도 폼 속)
//   size=t|s|display — G15-2 제목 크기(ga만). t --kui-t · s --kui-s · display 표시 단계(PageHead size="display" — .kui-display-head)
//   at=in|out — G15-3 제목 자리(ga만). in 판 안 맨 위 · out 판 밖 위(로고 줄 아래)
//   brand=app|frame — G15-4 로고 줄. app 앱 노드(지금) · frame 틀이 자료로 그림(흉내 — 값이 같아 그림은 같다)
//   layout=center|split — FocusPage layout
//   notice=1 — 실패 알림을 보임(ga · na · da는 판 바로 위 — 결정 148 · 어드민 지금 / now는 판 안 폼 속 — 견본 지금)
import type { ReactNode } from "react"
import {
  Alert,
  Button,
  Checkbox,
  Field,
  FocusPage,
  PageHead,
  Panel,
  PasswordField,
  PlainFrame,
  SectionHead,
} from "kriedombu-ui"

import "../g15.css"
import type { GapQuery } from "./slugs"

/** 견본 로그인 글(lib/screens/screen-copy.ts login과 같은 글) — 판정 쪽은 견본 화면 파일을 부르지 않는다(파생 시험: 견본 화면을 지워도 깨지지 않게) */
const c = {
  title: "로그인",
  description: "크리돔부 관리에 로그인합니다.",
  email: "메일",
  password: "비밀번호",
  keep: "로그인 유지",
  submit: "로그인",
  help: "비밀번호를 잊었다면 관리자에게 문의해 주십시오.",
  intro: "크리돔부 관리",
  introText: "주문 · 상품 · 정산을 한곳에서 관리합니다.",
  reject: {
    title: "메일이나 비밀번호가 맞지 않습니다",
    detail: (n: number) => `${n}번 더 틀리면 10분 동안 로그인할 수 없습니다.`,
  },
}

const OPTS = {
  cand: ["ga", "na", "da", "now"],
  size: ["t", "s", "display"],
  at: ["in", "out"],
  brand: ["app", "frame"],
  layout: ["center", "split"],
  notice: ["0", "1"],
} as const
type Opt = { [K in keyof typeof OPTS]: (typeof OPTS)[K][number] }

function read(q: GapQuery): Opt {
  return Object.fromEntries(
    Object.entries(OPTS).map(([k, all]) => [
      k,
      (all as readonly string[]).includes(q[k] ?? "") ? q[k] : all[0],
    ])
  ) as Opt
}

/** 로고 줄 — 고리 24 + 이름(--kui-t 700) · 고리↔글 8. frame은 틀이 brand 자료로 그린다는 흉내(값이 같다) */
function Brand({ o }: { o: Opt }) {
  return (
    <p className="demo-gap-g15-brand" data-by={o.brand}>
      <span aria-hidden="true" className="demo-gap-g15-ring" />
      {c.intro}
    </p>
  )
}

/** 틀이 그리는 머리(흉내) — h1 · 설명. size는 G15-2 */
function Head({ size }: { size: Opt["size"] }) {
  if (size === "display")
    return (
      <PageHead title={c.title} size="display" description={c.description} />
    )
  return (
    <div className="demo-gap-g15-head" data-size={size}>
      <h1 className="demo-gap-g15-title">{c.title}</h1>
      <p className="demo-gap-g15-desc">{c.description}</p>
    </div>
  )
}

function Notice() {
  return (
    <Alert
      tone="danger"
      live="alert"
      title={c.reject.title}
      description={c.reject.detail(3)}
    />
  )
}

/** 폼 칸 — 견본 login-form.tsx와 같은 칸(메일 · 비밀번호 · 유지 · 주 단추 · 안내 글) */
function Fields() {
  return (
    <>
      <Field
        label={c.email}
        name="email"
        type="email"
        autoComplete="username"
        hideRequiredMark
        isRequired
      />
      <PasswordField
        label={c.password}
        name="password"
        autoComplete="current-password"
        hideRequiredMark
        isRequired
      />
      <Checkbox name="keep">{c.keep}</Checkbox>
      <Button type="submit" fullWidth>
        {c.submit}
      </Button>
      <p className="demo-gap-g15-desc">{c.help}</p>
    </>
  )
}

function Form({ head }: { head?: ReactNode }) {
  return (
    <form
      method="dialog"
      noValidate
      aria-label={c.title}
      className="demo-gap-g15-form"
    >
      {head}
      <Fields />
    </form>
  )
}

function Column({ o }: { o: Opt }) {
  const notice = o.notice === "1"
  if (o.cand === "now")
    // 견본 지금 — 판 안 폼 속 날 h1(--kui-t) · 알림도 폼 속(견본 login-form.tsx:153-182)
    return (
      <>
        <Brand o={o} />
        <Panel as="div">
          <Form
            head={
              <>
                <h1 className="demo-gap-g15-title">{c.title}</h1>
                <p className="demo-gap-g15-desc">{c.description}</p>
                {notice && <Notice />}
              </>
            }
          />
        </Panel>
      </>
    )
  if (o.cand === "da")
    // 지금 공인 길 — 판 안 SectionHead level 1(황금 golden/focus-page.tsx · 어드민 v0.7 login-form.tsx:125-127)
    return (
      <>
        <Brand o={o} />
        {notice && <Notice />}
        <Panel as="div">
          <Form
            head={
              <SectionHead
                title={c.title}
                level={1}
                description={c.description}
              />
            }
          />
        </Panel>
      </>
    )
  if (o.cand === "na")
    // 머리만 틀 — h1 · 설명이 한 열 맨 위(판 밖) → 로고 줄 → 판
    return (
      <>
        <Head size="t" />
        <Brand o={o} />
        {notice && <Notice />}
        <Panel as="div">
          <Form />
        </Panel>
      </>
    )
  // 가 — 틀이 판까지: 로고 줄 → 알림(판 밖 위) → 판[h1 · 설명] → 폼. at=out이면 머리가 판 밖 위(로고 줄 아래)
  return (
    <>
      <Brand o={o} />
      {o.at === "out" && <Head size={o.size} />}
      {notice && <Notice />}
      <Panel as="div">
        <div className="demo-gap-g15-in">
          {o.at === "in" && <Head size={o.size} />}
          <Form />
        </div>
      </Panel>
    </>
  )
}

export function G15({ q }: { q: GapQuery }) {
  const o = read(q)
  const column = (
    <div className="demo-gap-g15" data-cand={o.cand}>
      <Column o={o} />
    </div>
  )
  return (
    <PlainFrame>
      {o.layout === "split" ? (
        <FocusPage
          layout="split"
          aside={{
            label: c.intro,
            children: <SectionHead title={c.intro} description={c.introText} />,
          }}
        >
          {column}
        </FocusPage>
      ) : (
        <FocusPage>{column}</FocusPage>
      )}
    </PlainFrame>
  )
}
