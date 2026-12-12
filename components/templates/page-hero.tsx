// 첫 화면 밴드(OverviewPage hero — 결정 161 G4 · 안쪽 도우미 — 내보내지 않음). 앱은 글 · 주소 · 그림 주소만 주고, 밴드 · 글 영역 · 그림 영역 · 쌓기는 템플릿이 그린다
// 판정(docs/누락-기능-G-판정.md G4-1 … 9): 슬롯은 템플릿의 닫힌 슬롯(가) · 넓으면 글 60 : 그림 40(Polaris MediaCard) · 좁으면 그림을 글 아래 16:9로 화면 끝에서 끝까지 ·
//   나란히 시작은 밴드 760(Split half 임계값) · 바탕 accent-soft · 위아래 64(Radix Section 3 — --kui-space-9) · 1584 위에서도 그림은 화면 끝까지 · 제목은 디스플레이 스케일(G5)
// 배치: 이름 줄 그리드(Mulligan 「Layout Breakouts」 · Comeau 「Full-Bleed」 · Powell left-only) — 글은 페이지 열에 서고(Carbon 「type never hangs」) 그림만 끝 쪽
//   화면 끝(full-end)까지 번진다. 셸 main이 이미 화면 너비이라 100vw를 쓰지 않는다. 글 영역은 Container(full)라 본문 Container와 같은 왼쪽 선 · 이름 kui 컨테이너를 연다
//   (안의 버튼 그룹이 글 영역 너비로 바뀜 — 부모 480 아래 꽉 참). 디스플레이 스케일 임계값은 밴드 너비(kui-hero 1024)로 측정한다
// eyebrow(결정 162 G22 · docs/누락-기능-G15-G27-판정.md G22-1 … 3): 닫힌 글 데이터 · h1 밖 위(페이지 제목은 핵심 문장 그대로) · --kui-x 보조 텍스트 색 · 제목과 사이 4
//   (결정 161 G6-3 Banner eyebrow와 같은 값 — Primer Hero.Label muted · GOV.UK caption)
// 설명(결정 162 G26 · 같은 판정 파일 G26-1 … 3): --kui-s 보조 텍스트(GOV.UK body-l) · [eyebrow · 제목] ↔ 설명 사이 --kui-space-5 24(Primer Brand Hero) · 히어로만
//   (PageHead size="display" 설명은 --kui-x 그대로)
import { Fragment, useId } from "react"

import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { domProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Photo } from "../photo/Photo.tsx"
import { actionOf } from "./page-head.tsx"
import type { PageHero } from "./types.ts"

const isDev = process.env.NODE_ENV !== "production"

/** 첫 화면 밴드 — section(h1로 이름) > 그리드 > 글 영역 · 그림 영역 */
export function HeroBand({ hero }: { hero: PageHero }) {
  const titleId = useId()
  const { eyebrow, title, text, primaryAction, secondaryAction, media } = hero
  const lines = typeof title === "string" ? [title] : title
  const acts = [primaryAction, secondaryAction].filter((a) => a != null)
  const iconed = acts.filter((a) => a.icon)
  // 한 줄에서 아이콘을 섞지 않음(결정 161 G3-2 · Carbon Button) — 헤더 액션 바와 같은 규칙
  if (isDev && iconed.length > 0 && iconed.length < acts.length)
    console.warn(
      `kriedombu-ui 첫 화면 밴드: 액션 바에 아이콘이 있는 액션(${iconed.map((a) => a.label).join(" · ")})과 없는 액션이 섞였습니다 — 모두 주거나 모두 빼십시오(Carbon Button · 결정 161 G3-2).`
    )
  return (
    <section
      {...domProps(hero, "page-hero")}
      aria-labelledby={titleId}
      className="kui-hero"
    >
      <div className="kui-hero-grid" data-media={media ? "" : undefined}>
        <div className="kui-hero-text">
          <Container size="full">
            <div className="kui-hero-stack">
              <div className="kui-hero-copy">
                <div className="kui-hero-head">
                  {eyebrow && (
                    <span className="kui-hero-eyebrow" data-slot="page-eyebrow">
                      {eyebrow}
                    </span>
                  )}
                  <h1
                    id={titleId}
                    className="kui-hero-title kui-display-hero"
                    data-slot="page-title"
                  >
                    {lines.map((line, i) => (
                      <Fragment key={i}>
                        {i > 0 && <br />}
                        {line}
                      </Fragment>
                    ))}
                  </h1>
                </div>
                {text != null && <p className="kui-hero-sub">{text}</p>}
              </div>
              {acts.length > 0 && (
                <div
                  className="kui-hero-actions"
                  data-slot="page-actions"
                  data-print-hide=""
                >
                  <ButtonGroup align="start">
                    {primaryAction &&
                      actionOf(primaryAction, "primary", false, "primary")}
                    {secondaryAction &&
                      actionOf(secondaryAction, "outline", false, "secondary")}
                  </ButtonGroup>
                </div>
              )}
            </div>
          </Container>
        </div>
        {media && (
          <div className="kui-hero-media" data-slot="page-hero-media">
            <Photo
              src={media.src}
              alt={media.alt}
              ratio="fill"
              radius="none"
              placeholder="stripes"
              isPriority
            />
          </div>
        )}
      </div>
    </section>
  )
}
