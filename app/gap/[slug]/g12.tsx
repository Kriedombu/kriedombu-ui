"use client"

// G12 Scope 다크 후보(docs/빈틈-G-조사.md G12 절 「판정 항목과 그리는 법」) — 구역 다크(Scope mode="dark")가 앱 프리셋 다크를 따르는가.
// 가짜 앱 프리셋(웹 d-l1 값)과 후보 흉내는 이음 CSS(g12.css)가 <html> 클래스 · data 아래에서만 건다 — 이 페이지가 붙은 동안 effect가 달고 떠날 때 뗀다(g14 꼴).
// 질의(모르는 값은 첫 값 = 권고):
//   cand=ga|now|leaf|na|fixed — 가(구역이 앱 다크) · 지금 견본(패키지 굳힌 테마 다크) · 웹 실제 흉내(HeroUI 다크 + 페이지 값 섞임) · 나(반전 판) · 잎 고정 짙은 판(--hero)
//   app=d-l1|none — none이면 가짜 앱 프리셋 없이 패키지 테마(대런)만 · named=0|1 — 1이면 전체를 Scope theme="web"(견본 이름 테마)으로 감쌈(앱 프리셋은 걸지 않음)
//   nest=0|1 — 다크 구역 안 Scope mode="light" · fix=none|not|scope — 항목 3 흉내(named=1 · nest=1과 함께)
//   bg=none|paint — 구역이 바탕을 칠함(항목 4) · portal=0|1 — 구역 안 Menu · Tooltip(포털 뿌리가 구역 값을 받는지)
import { useEffect, useState, type ReactNode } from "react"
import {
  Button,
  ButtonGroup,
  ButtonLink,
  Columns,
  Field,
  Menu,
  OverviewPage,
  Panel,
  PlainFrame,
  ProgressBar,
  Scope,
  SegmentedControl,
  StatusBadge,
  TextLink,
  Tooltip,
} from "kriedombu-ui"

import "../g12.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g12${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const CAND = ["ga", "now", "leaf", "na", "fixed"] as const
const APP = ["d-l1", "none"] as const
const FIX = ["none", "not", "scope"] as const
type Cand = (typeof CAND)[number]
type Fix = (typeof FIX)[number]

const LABEL: Record<Cand, string> = {
  ga: "가 — 구역이 앱 테마의 다크를 따름(앱 테마를 뿌리 · 구역 두 꼴로)",
  now: "지금 견본 — 구역에 패키지 굳힌 테마(대런) 다크",
  leaf: "웹 실제 흉내 — 구역에 HeroUI 기본 다크 36 + 페이지 모드 값 52가 섞임",
  na: "나 — 반전 판 토큰(구역 없음 · 다른 모드의 판 · 글 · 링크 값을 빌림 — 근거 없음)",
  fixed: "잎 고정 짙은 판 — 두 모드 같은 --hero(#222f3f · 근거 없음)",
}
const FIX_LABEL: Record<Fix, string> = {
  none: "가까움 고침 없음(지금 생성기)",
  not: "가까움 고침 (1) 조상 꼴 다크에 :not 거름",
  scope: "가까움 고침 (2) @scope 가까움",
}

/** <html>에 이 페이지의 표시를 단다 — 가짜 앱 프리셋 · 후보 흉내 규칙(g12.css)이 이 아래에서만 맞는다 */
function useHtmlMarks(app: boolean, cand: Cand, fix: Fix) {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add("demo-gap-g12")
    if (app) root.classList.add("demo-gap-g12-app")
    root.dataset.g12 = cand
    root.dataset.g12Fix = fix
    return () => {
      root.classList.remove("demo-gap-g12", "demo-gap-g12-app")
      delete root.dataset.g12
      delete root.dataset.g12Fix
    }
  }, [app, cand, fix])
}

/** 잴 역할 — [보이는 이름, 변수] */
const ROLES = [
  ["판", "surface"],
  ["글", "foreground"],
  ["선택 칸", "sel"],
  ["올린 칸", "hover"],
  ["주 단추", "action"],
  ["링크", "link"],
  ["초점", "focus"],
  ["강조", "accent"],
] as const
type Role = (typeof ROLES)[number][1]

/** 색 글(rgb · oklch · color-mix 결과 모두)을 sRGB 8비트로 — 캔버스에 바탕을 칠하고 그 위에 겹쳐 반투명도 바탕과 섞은 값 */
function toRgb(
  ctx: CanvasRenderingContext2D,
  color: string,
  under: string
): [number, number, number] {
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, 1, 1)
  ctx.fillStyle = under
  ctx.fillRect(0, 0, 1, 1)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}
const hex = (c: [number, number, number]) =>
  `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`
/** WCAG 2.2 상대 휘도 · 대비 */
const lum = (c: [number, number, number]) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: [number, number, number], b: [number, number, number]) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return ((hi + 0.05) / (lo + 0.05)).toFixed(2)
}

type Read = { values: [string, string][]; pairs: [string, string][] }

/** 잰 값 줄 — 칸 안 탐침의 계산된 색으로 역할 값과 대비를 적는다(조사 1-3 표의 셈을 그림에서 본다). 페이지 모드 · 표시가 바뀌면 다시 잰다 */
function Measure({ plate = "var(--surface)" }: { plate?: string }) {
  const [box, setBox] = useState<HTMLElement | null>(null)
  const [read, setRead] = useState<Read | null>(null)
  useEffect(() => {
    if (!box) return
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return
    let frame = 0
    const run = () => {
      const color = (name: string) =>
        getComputedStyle(
          box.querySelector<HTMLElement>(`[data-probe="${name}"]`) ?? box
        ).color
      const under = color("plate")
      const c = Object.fromEntries(
        ROLES.map(([, v]) => [v, toRgb(ctx, color(v), under)])
      ) as Record<Role, [number, number, number]>
      const p = toRgb(ctx, under, "#ffffff")
      setRead({
        values: [
          ["판", hex(p)],
          ...ROLES.filter(([, v]) => v !== "surface").map(
            ([k, v]) => [k, hex(c[v])] as [string, string]
          ),
        ],
        pairs: [
          ["글 ↔ 판", ratio(c.foreground, p)],
          ["글 ↔ 선택 칸", ratio(c.foreground, c.sel)],
          ["글 ↔ 올린 칸", ratio(c.foreground, c.hover)],
          ["링크 ↔ 판", ratio(c.link, p)],
          ["초점 ↔ 판", ratio(c.focus, p)],
        ],
      })
    }
    const later = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(run)
    }
    later()
    const watch = new MutationObserver(later)
    watch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-g12", "data-g12-fix"],
    })
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [box])
  return (
    <div ref={setBox} className="demo-gap-g12-measure">
      <span
        className="demo-gap-g12-probe"
        data-probe="plate"
        style={{ color: plate }}
      />
      {ROLES.map(([, v]) => (
        <span
          key={v}
          className="demo-gap-g12-probe"
          data-probe={v}
          style={{ color: `var(--${v})` }}
        />
      ))}
      {read ? (
        <>
          <p>
            {read.values.map(([k, v]) => (
              <span key={k}>
                <span
                  className="demo-gap-g12-swatch"
                  style={{ background: v }}
                  aria-hidden="true"
                />
                {k} {v}{" "}
              </span>
            ))}
          </p>
          <p>
            대비{" "}
            {read.pairs.map(([k, v]) => (
              <span key={k}>
                {k} {v}{" "}
              </span>
            ))}
          </p>
        </>
      ) : (
        <p>재는 중입니다</p>
      )}
    </div>
  )
}

/** 세 칸에 같은 견본 — 판 · 글 · 링크 · 단추 · 선택 칸(--sel) · 입력 칸 · 상태 · 진행 */
function Specimen({ title, portal }: { title: string; portal?: boolean }) {
  return (
    <Panel title={title} headingLevel={2}>
      <div className="demo-gap-g12-stack">
        <p className="demo-gap-g12-text">
          주문하신 상품은 내일 출고합니다.{" "}
          <TextLink href={HERE("?at=ship")}>배송 안내 보기</TextLink>
        </p>
        <ButtonGroup align="start">
          <ButtonLink href={HERE("?at=order")}>주문하기</ButtonLink>
          <ButtonLink variant="secondary" href={HERE("?at=cart")}>
            장바구니
          </ButtonLink>
        </ButtonGroup>
        <SegmentedControl
          label="기간"
          options={[
            { value: "w", label: "1주" },
            { value: "m", label: "1개월" },
            { value: "y", label: "1년" },
          ]}
          defaultValue="m"
        />
        <Field label="받는 분" placeholder="이름을 입력하세요" />
        <StatusBadge tone="success">배송 완료</StatusBadge>
        <ProgressBar label="출고 준비" value={60} />
        {portal && (
          <ButtonGroup align="start">
            <Menu
              trigger={<Button variant="outline">구역 메뉴</Button>}
              label="구역 메뉴"
              sections={[
                {
                  id: "acts",
                  items: [
                    { id: "copy", label: "주문 번호 복사" },
                    { id: "print", label: "명세서 인쇄" },
                    { id: "cancel", label: "주문 취소" },
                  ],
                },
              ]}
            />
            <Tooltip content="구역의 풍선">
              <Button variant="outline">구역 풍선</Button>
            </Tooltip>
          </ButtonGroup>
        )}
        <Measure />
      </div>
    </Panel>
  )
}

/** 다크 구역 안 라이트 구역(조사 1-3 · 1-4) */
function NestSpecimen() {
  return (
    <Panel title="안쪽 라이트 구역" headingLevel={3}>
      <div className="demo-gap-g12-stack">
        <p className="demo-gap-g12-text">
          다크 구역 안에서 라이트로 되돌린 판입니다.{" "}
          <TextLink href={HERE("?at=nest")}>자세히 보기</TextLink>
        </p>
        <ButtonGroup align="start">
          <ButtonLink href={HERE("?at=nest-order")}>주문하기</ButtonLink>
        </ButtonGroup>
        <Measure />
      </div>
    </Panel>
  )
}

/** 항목 5 — 짙은 판(홍보 판) 꼴. surface는 구역 다크 + 판(가 뒤) · inverse는 나 · fixed는 잎 --hero */
function Plate({ kind }: { kind: "surface" | "inverse" | "fixed" }) {
  return (
    <div className="demo-gap-g12-plate" data-plate={kind}>
      <h2 className="demo-gap-g12-plate-title">겨울 신상품 최대 30% 할인</h2>
      <p className="demo-gap-g12-plate-text">
        12월 31일까지 기획전 상품을 할인된 가격에 주문할 수 있습니다.
      </p>
      <p className="demo-gap-g12-text">
        <TextLink href={HERE("?at=plate")}>기획전 안내 보기</TextLink>
      </p>
      <ButtonGroup align="start">
        <ButtonLink href={HERE("?at=plate-main")}>기획전 보기</ButtonLink>
        <ButtonLink variant="secondary" href={HERE("?at=plate-sub")}>
          쿠폰 받기
        </ButtonLink>
      </ButtonGroup>
      <Measure
        plate={
          kind === "inverse"
            ? "var(--demo-inv-bg)"
            : kind === "fixed"
              ? "var(--hero, #222f3f)"
              : "var(--surface)"
        }
      />
    </div>
  )
}

function Col({ cap, children }: { cap: string; children: ReactNode }) {
  return (
    <div className="demo-gap-g12-col">
      <p className="demo-gap-g12-cap">{cap}</p>
      {children}
    </div>
  )
}

export function G12({ q }: { q: GapQuery }) {
  const cand = pick(q.cand, CAND)
  const named = q.named === "1"
  // 이름 테마 판(항목 3)은 패키지 이름 테마 web만 — 앱 프리셋을 걸면 그 값이 구역을 덮어 결함이 가려진다
  const app = !named && pick(q.app, APP) === "d-l1"
  const nest = q.nest === "1"
  const fix = pick(q.fix, FIX)
  const paint = q.bg === "paint"
  const portal = q.portal === "1"
  useHtmlMarks(app, cand, fix)

  const zoneBody = (inner: ReactNode) =>
    paint ? <div className="demo-gap-g12-zone">{inner}</div> : inner
  const appName = named
    ? "견본 이름 테마 web"
    : app
      ? "앱 프리셋(d-l1)"
      : "패키지 테마(대런)"

  const truth = (
    <div className="demo-gap-g12-truth" data-theme="dark">
      {zoneBody(
        <div className="demo-gap-g12-stack">
          <Specimen title="정답 판" />
          {nest && (
            <div className="demo-gap-g12-truth-light" data-theme="light">
              <NestSpecimen />
            </div>
          )}
        </div>
      )}
    </div>
  )

  const zone =
    cand === "na" || cand === "fixed" ? (
      <Plate kind={cand === "na" ? "inverse" : "fixed"} />
    ) : (
      <Scope mode="dark">
        {zoneBody(
          <div className="demo-gap-g12-stack">
            <Specimen title="구역 안 판" portal={portal} />
            {nest && (
              <Scope mode="light">
                <NestSpecimen />
              </Scope>
            )}
            <Plate kind="surface" />
          </div>
        )}
      </Scope>
    )

  const desc = [
    LABEL[cand],
    appName,
    ...(named ? [FIX_LABEL[fix]] : []),
    ...(paint ? ["구역이 바탕을 칠함"] : []),
  ].join(" · ")

  const body = (
    <div className="demo-gap-g12-stack">
      <p className="demo-gap-g12-note">
        세 칸 — 정답(앱의 다크 값) · 후보(구역 또는 판) · 페이지 그대로(지금
        페이지 모드의 앱 값). 판 아래 줄은 그 자리에서 계산된 역할 색과
        대비입니다.
      </p>
      <Columns count={3}>
        <Col cap={`정답 — ${appName}의 다크`}>{truth}</Col>
        <Col cap={`후보 — ${LABEL[cand]}`}>{zone}</Col>
        <Col cap="페이지 그대로 — 구역 없음">
          <Specimen title="페이지 판" />
        </Col>
      </Columns>
    </div>
  )

  return (
    <PlainFrame>
      <OverviewPage
        width="full"
        header={{ title: "G12 구역 다크", description: desc }}
      >
        {named ? <Scope theme="web">{body}</Scope> : body}
      </OverviewPage>
    </PlainFrame>
  )
}
