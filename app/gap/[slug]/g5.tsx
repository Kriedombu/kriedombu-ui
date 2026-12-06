"use client"

// G5 표시 글 크기 후보(docs/빈틈-G-조사.md G5 절 「판정 항목과 그리는 법」) — 한 페이지에 역할 셋(히어로 제목 · 페이지 제목 · 큰 절 제목)을 위에서 아래로.
// 후보 값은 ../g5.css의 판정용 변수가 흉내 낸다(패키지 토큰 · 부품은 고치지 않음). 각 제목 아래 잰 값 줄이 getComputedStyle 값을 찍는다
// 질의: cand=ga|now|leaf|na|da(기본 ga — 권고) · wide=9|8 · at=1024|768 · weight=700|600|500 · lh=radix|ko · track=radix|0 ·
//       density=compact|regular|roomy · follow=1(밀도마다 한 단계 밂) · page=step|35|t(페이지 · 큰 절 제목 단계). wide 뒤는 가 안 갈래
import { useEffect, useRef, type ReactNode, type RefObject } from "react"
import {
  ButtonLink,
  Container,
  OverviewPage,
  PageHead,
  Panel,
  PlainFrame,
  Scope,
} from "kriedombu-ui"

import "../g5.css"
import type { GapQuery } from "./slugs"

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

type Opt = {
  cand: "ga" | "now" | "leaf" | "na" | "da"
  wide: "9" | "8"
  at: "1024" | "768"
  weight: "700" | "600" | "500"
  lh: "radix" | "ko"
  track: "radix" | "0"
  density: "compact" | "regular" | "roomy"
  follow: boolean
  page: "step" | "35" | "t"
}

const CAND_NAME: Record<Opt["cand"], string> = {
  ga: "가 Radix 8 · 9 고정 + 칸 문턱 내림",
  now: "지금(모두 --kui-t)",
  leaf: "옮기기 전 잎(뷰포트 1024에서 36 → 48)",
  na: "나 Carbon expressive 유동",
  da: "다 clamp 유동(잎 36–48)",
}

/** 1280 화면 · 배율 1에서 히어로 제목 크기(셈) — 확대 흉내(배율 2 · 3) 그림에서 「처음 × 배율 대비 %」의 바탕. 지금(now)은 밀도 토큰이라 비움 */
function heroAt1280(o: Opt): number | null {
  if (o.cand === "leaf" || o.cand === "da") return 48
  if (o.cand === "na") return 59.25
  if (o.cand === "ga")
    return o.wide === "8" || (o.follow && o.density === "compact") ? 35 : 60
  return null
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** 잰 값 줄 — 대상 제목의 계산된 글 크기 / 줄 · 굵기 · 자간 · 줄 수(배율이 1보다 크면 기기 픽셀과 1280 · 1배 대비 %) */
function Measure({
  label,
  box,
  base = null,
  deps,
}: {
  label: string
  box: RefObject<HTMLElement | null>
  base?: number | null
  deps: string
}) {
  const out = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const write = () => {
      const root = box.current
      const el = root?.matches("h1, h2, h3")
        ? root
        : root?.querySelector<HTMLElement>("h1, h2, h3")
      const p = out.current
      if (!el || !p) return
      const cs = getComputedStyle(el)
      const fs = parseFloat(cs.fontSize)
      const lh = parseFloat(cs.lineHeight)
      const ls = parseFloat(cs.letterSpacing) || 0
      const lines = lh ? Math.round(el.getBoundingClientRect().height / lh) : 0
      let t = `${label} — 잰 값 ${r1(fs)}px / ${Number.isNaN(lh) ? "normal" : `${r1(lh)}px`} · 굵기 ${cs.fontWeight} · 자간 ${r1(ls * 100) / 100}px(${r1((ls / fs) * 1000) / 1000}em) · ${lines}줄`
      const dpr = window.devicePixelRatio
      if (dpr > 1 && base)
        t += ` · 배율 ${dpr}: 기기 픽셀 ${r1(fs * dpr)} = 1280 · 1배(${base}px)의 ${Math.round(((fs * dpr) / base) * 100)}%`
      p.textContent = t
    }
    write()
    void document.fonts?.ready.then(write)
    window.addEventListener("resize", write)
    return () => window.removeEventListener("resize", write)
  }, [box, base, label, deps])
  return <p ref={out} className="demo-gap-g5-measure" />
}

/** 판정 정보 줄 — 화면 폭 · kui 칸 폭(문턱이 보는 값) · 배율 · 후보 */
function Info({
  box,
  text,
}: {
  box: RefObject<HTMLElement | null>
  text: string
}) {
  const out = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const write = () => {
      const p = out.current
      const w = box.current?.getBoundingClientRect().width
      if (!p || w == null) return
      p.textContent = `${text} · 화면 폭 ${window.innerWidth}px · kui 칸 폭 ${Math.round(w)}px · 배율 ${window.devicePixelRatio}`
    }
    write()
    window.addEventListener("resize", write)
    return () => window.removeEventListener("resize", write)
  }, [box, text])
  return <p ref={out} className="demo-gap-g5-measure" />
}

function Role({
  role,
  label,
  deps,
  children,
}: {
  role: "page" | "sec"
  label: string
  deps: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={box}
      className="demo-gap-g5-role demo-gap-g5-block"
      data-role={role}
    >
      {children}
      <Measure label={label} box={box} deps={deps} />
    </div>
  )
}

export function G5({ q }: { q: GapQuery }) {
  const o: Opt = {
    cand: pick(q.cand, ["ga", "now", "leaf", "na", "da"] as const),
    wide: pick(q.wide, ["9", "8"] as const),
    at: pick(q.at, ["1024", "768"] as const),
    weight: pick(q.weight, ["700", "600", "500"] as const),
    lh: pick(q.lh, ["radix", "ko"] as const),
    track: pick(q.track, ["radix", "0"] as const),
    density: pick(q.density, ["compact", "regular", "roomy"] as const),
    follow: q.follow === "1",
    page: pick(q.page, ["step", "35", "t"] as const),
  }
  const deps = JSON.stringify(o)
  const hero = useRef<HTMLHeadingElement>(null)
  const heroBox = useRef<HTMLDivElement>(null)
  const ga = o.cand === "ga"
  const info = [
    `후보 ${CAND_NAME[o.cand]}`,
    ga &&
      `넓은 폭 ${o.wide} · 문턱 ${o.at} · 굵기 ${o.weight} · 줄 ${o.lh === "ko" ? "한글 여유" : "Radix"} · 자간 ${o.track === "0" ? "0" : "Radix"} · 페이지 제목 ${o.page}${o.follow ? " · 밀도 따라 밂" : ""}`,
    `밀도 ${o.density}`,
  ]
    .filter(Boolean)
    .join(" · ")
  return (
    <PlainFrame>
      <Scope density={o.density}>
        <div
          className="demo-gap-g5"
          data-cand={o.cand}
          data-wide={o.wide}
          data-at={o.at}
          data-weight={o.weight}
          data-lh={o.lh}
          data-track={o.track}
          data-dens={o.density}
          data-follow={o.follow ? "1" : undefined}
          data-page={o.page}
        >
          <section className="demo-gap-g5-band" aria-labelledby="g5-hero">
            <Container>
              <div ref={heroBox} className="demo-gap-g5-hero">
                <div className="demo-gap-g5-hero-text">
                  <h1
                    ref={hero}
                    id="g5-hero"
                    className="demo-gap-g5-role demo-gap-g5-hero-title"
                    data-role="hero"
                  >
                    필요한 항목을 찾아
                    <br />
                    바로 신청하세요
                  </h1>
                  <p className="demo-gap-g5-lead">
                    상세 화면에서 위치와 단위를 선택하면 지금 신청할 수 있는지
                    먼저 알려 드립니다.
                  </p>
                  <div className="demo-gap-g5-actions">
                    <ButtonLink href="#g5-page" fullWidth="narrow">
                      항목 목록 보기
                    </ButtonLink>
                    <ButtonLink
                      href="#g5-sec"
                      variant="outline"
                      fullWidth="narrow"
                    >
                      내 신청
                    </ButtonLink>
                  </div>
                  <Measure
                    label="① 히어로 제목"
                    box={hero}
                    base={heroAt1280(o)}
                    deps={deps}
                  />
                </div>
                <div className="demo-gap-g5-media" aria-hidden="true" />
              </div>
            </Container>
          </section>
          <OverviewPage>
            <Role
              role="page"
              label="② 페이지 제목(목록 페이지 h1 자리)"
              deps={deps}
            >
              <PageHead
                id="g5-page"
                level={2}
                title="항목 목록"
                description="조건에 맞는 항목을 찾아 바로 신청할 수 있습니다."
              />
            </Role>
            <Role role="sec" label="③ 큰 절 제목" deps={deps}>
              <PageHead id="g5-sec" level={2} title="카테고리별로 찾아보세요" />
              <Panel as="div">
                <p className="demo-gap-g5-body">
                  카테고리를 선택하면 그 안의 항목만 보입니다. 본문 글과 제목의
                  크기 차이를 보려고 둔 판입니다.
                </p>
              </Panel>
            </Role>
            <Info box={heroBox} text={info} />
          </OverviewPage>
        </div>
      </Scope>
    </PlainFrame>
  )
}
