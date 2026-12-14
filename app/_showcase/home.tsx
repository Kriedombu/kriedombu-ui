// 문서 사이트 홈(설계 3절 · 시안 home.html) — 히어로(정의 · 시작 버튼 · 설치 줄 · 주석 그림) · 구성 카드 6 · 누가 쓰나요 3 · 원칙 3 · 활용 사례.
// 수는 손으로 적지 않는다(결정 209) — 레지스트리 · tokens.json · 린트 규칙 · examples.json · 시드 테마에서 센다
import { readFileSync } from "node:fs"
import path from "node:path"
import Image from "next/image"
import type { ReactNode } from "react"

import {
  ButtonLink,
  CardGrid,
  Code,
  CodeBlock,
  Columns,
  Container,
  LinkCard,
  NumberList,
  PageHead,
  Prose,
  Row,
  SectionHead,
  Split,
  Stack,
} from "kriedombu-ui"
import tokens from "kriedombu-ui/tokens.json"

import examples from "../../examples/examples.json"
import SEEDS from "../_themes/seeds.json"
import { ALL_MANIFESTS } from "./manifest"
import { COMPONENTS, COMPONENT_GROUPS, DOC_PAGES, TEMPLATES } from "./site"

/** DTCG 토큰 수($value를 가진 것) */
const tokenCount = (() => {
  let n = 0
  const walk = (o: unknown) => {
    if (o && typeof o === "object") {
      if ("$value" in o) n++
      else for (const v of Object.values(o)) walk(v)
    }
  }
  walk(tokens)
  return n
})()

/** 컴포지션 린트 규칙 수 — components/lint/rules.ts의 RULES 표 줄 */
const ruleCount = (() => {
  const src = readFileSync(
    path.join(process.cwd(), "components", "lint", "rules.ts"),
    "utf8"
  )
  const body = src.slice(src.indexOf("export const RULES"))
  return (body.slice(0, body.indexOf("\n}")).match(/^\s+"[\w-]+":/gm) ?? [])
    .length
})()

/** 홈 주석 그림의 번호 자리 — 찍기 도구가 렌더한 요소의 상자를 남긴 것(scripts/showcase-pv.mjs shoot · public 밖이면 없음) */
type Box = { mark: string; x: number; y: number; w: number; h: number }
const HERO_W = 560
const HERO_H = 400
const boxes: Box[] = (() => {
  try {
    return (
      JSON.parse(
        readFileSync(
          path.join(process.cwd(), "public", "showcase", "pv", "boxes.json"),
          "utf8"
        )
      ).hero ?? []
    )
  } catch {
    return []
  }
})()
const summaryOf = (name: string) =>
  ALL_MANIFESTS.find((m) => m.name === name)?.summary ?? ""

/** 영역 도식(장식 — 카드 글이 이름 · 역할을 맡음). 색은 사이트 테마의 역할 값 */
const DIAG: Record<string, ReactNode> = {
  "get-started": (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="4"
        y="12"
        width="56"
        height="40"
        rx="6"
        fill="var(--surface-secondary)"
        stroke="var(--border)"
      />
      <path
        d="M14 28l6 4-6 4"
        stroke="var(--foreground)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="26" y="34" width="18" height="3" rx="1.5" fill="var(--muted)" />
    </svg>
  ),
  foundations: (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="20" cy="22" r="10" fill="var(--foreground)" />
      <circle
        cx="40"
        cy="22"
        r="10"
        fill="var(--surface-tertiary)"
        stroke="var(--border)"
      />
      <rect
        x="8"
        y="40"
        width="22"
        height="14"
        rx="3"
        fill="var(--surface-tertiary)"
      />
      <rect x="36" y="42" width="22" height="3" rx="1.5" fill="var(--muted)" />
      <rect x="36" y="50" width="14" height="3" rx="1.5" fill="var(--muted)" />
    </svg>
  ),
  components: (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="6"
        y="12"
        width="26"
        height="12"
        rx="4"
        fill="var(--foreground)"
      />
      <rect
        x="36"
        y="12"
        width="22"
        height="12"
        rx="4"
        fill="var(--background)"
        stroke="var(--control-line)"
      />
      <rect
        x="6"
        y="32"
        width="52"
        height="12"
        rx="4"
        fill="var(--background)"
        stroke="var(--control-line)"
      />
      <rect
        x="44"
        y="35"
        width="11"
        height="6"
        rx="3"
        fill="var(--foreground)"
      />
      <rect
        x="6"
        y="50"
        width="20"
        height="6"
        rx="3"
        fill="var(--surface-tertiary)"
      />
    </svg>
  ),
  patterns: (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="6"
        y="8"
        width="16"
        height="14"
        rx="3"
        fill="var(--background)"
        stroke="var(--border)"
      />
      <rect
        x="24"
        y="8"
        width="16"
        height="14"
        rx="3"
        fill="var(--background)"
        stroke="var(--border)"
      />
      <rect
        x="42"
        y="8"
        width="16"
        height="14"
        rx="3"
        fill="var(--background)"
        stroke="var(--border)"
      />
      <rect
        x="6"
        y="28"
        width="34"
        height="28"
        rx="3"
        fill="var(--surface-tertiary)"
        stroke="var(--border)"
      />
      <rect
        x="42"
        y="28"
        width="16"
        height="28"
        rx="3"
        fill="var(--background)"
        stroke="var(--border)"
      />
    </svg>
  ),
  templates: (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="4"
        y="6"
        width="56"
        height="52"
        rx="5"
        fill="var(--background)"
        stroke="var(--border)"
      />
      <rect
        x="4"
        y="6"
        width="56"
        height="9"
        rx="4"
        fill="var(--surface-tertiary)"
      />
      <rect
        x="9"
        y="20"
        width="12"
        height="33"
        rx="2"
        fill="var(--surface-secondary)"
      />
      <rect
        x="25"
        y="20"
        width="30"
        height="7"
        rx="2"
        fill="var(--surface-tertiary)"
      />
      <rect
        x="25"
        y="31"
        width="30"
        height="22"
        rx="2"
        fill="var(--surface-secondary)"
      />
    </svg>
  ),
  guidelines: (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle
        cx="22"
        cy="32"
        r="15"
        fill="var(--surface-secondary)"
        stroke="var(--foreground)"
        strokeWidth="2"
      />
      <path
        d="m15 32 5 5 9-10"
        stroke="var(--foreground)"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="42" y="24" width="16" height="3" rx="1.5" fill="var(--muted)" />
      <rect x="42" y="31" width="12" height="3" rx="1.5" fill="var(--muted)" />
      <rect x="42" y="38" width="14" height="3" rx="1.5" fill="var(--muted)" />
    </svg>
  ),
}

/** 구성 카드 6(설계 3-3) — [영역, 이름, 언제 가나, 들어 있는 것, 센 수] */
const AREA_CARDS: [string, string, string, string, string][] = [
  [
    "get-started",
    "시작하기",
    "처음 설치해 첫 화면을 띄울 때 갑니다.",
    "설치 · PostCSS · 앱 CSS · 루트 레이아웃 · 검사 도구 · AI 에이전트",
    `문서 ${DOC_PAGES["get-started"].length}개`,
  ],
  [
    "foundations",
    "파운데이션",
    "색 · 글 · 간격 값이 어디서 오고 어떻게 고르는지 볼 때 갑니다.",
    "테마 만들기 · 색 역할 · 타이포그래피 · 간격 · Radius · 밀도",
    `토큰 ${tokenCount}개 · 시드 테마 ${SEEDS.length}개`,
  ],
  [
    "components",
    "컴포넌트",
    "화면에 놓을 컴포넌트를 고르고 속성 · 키보드 동작을 확인할 때 갑니다.",
    "기능별 묶음 — 버튼 · 선택 · 입력 · 다이얼로그 · 표와 목록 …",
    `${COMPONENT_GROUPS.length}개 묶음 · ${COMPONENTS.length}개`,
  ],
  [
    "patterns",
    "패턴",
    "컴포넌트를 어떻게 놓고 묶는지(간격 · 카드 그리드 · 열 나눔) 정할 때 갑니다.",
    "부모가 쥐는 간격 · 카드 그리드 · 열 나눔 · 필터 열",
    `컴포지션 린트 ${ruleCount}규칙`,
  ],
  [
    "templates",
    "템플릿",
    "화면의 뼈대(셸 · 페이지 템플릿)를 고를 때 갑니다.",
    "셸 — 사이트 · 어드민 · 빈 셸 / 페이지 템플릿 — 목록 · 상세 · 폼 …",
    `셸 ${examples.frames.length} · 페이지 ${examples.pages.length} · 템플릿 컴포넌트 ${TEMPLATES.length}`,
  ],
  [
    "guidelines",
    "가이드라인",
    "접근성 기준 · 지원 브라우저 · 버전 규칙을 확인할 때 갑니다.",
    "접근성(WCAG 2.2 AA) · 스크린 리더 · 브라우저 · 버전",
    `문서 ${DOC_PAGES.guidelines.length}개`,
  ],
]

/** 누가 쓰나요 3 — [이름, 설명, 갈 곳 글, 주소] */
const WHO: [string, string, string, string][] = [
  [
    "앱 개발자",
    "설치부터 첫 화면까지 — PostCSS · 앱 CSS · 루트 레이아웃 · 오류 화면",
    "시작하기 → 설치",
    "/get-started/install",
  ],
  [
    "AI 에이전트",
    `컴포넌트 매니페스트 · 예제 페이지 ${examples.pages.length}개 · 앱 AGENTS.md · 컴포지션 린트로 화면을 조합`,
    "시작하기 → AI 에이전트",
    "/get-started/ai-agents",
  ],
  [
    "기여자",
    "새 컴포넌트를 두는 자리 · 검사 · 버전 올리기",
    "가이드라인 → 기여",
    "/guidelines/contributing",
  ],
]

const PRINCIPLES: [string, string][] = [
  [
    "시스템이 정하고 화면이 따릅니다",
    "화면이 고르는 것은 색 값 · 밀도 하나 · 배치 셋뿐입니다. 컴포넌트 모양을 화면에서 덮어쓰지 않습니다.",
  ],
  [
    "지어내지 않고 레퍼런스에서 고릅니다",
    "값 = Radix Themes · 쓰는 규칙 = Carbon · 동작 = WAI-ARIA APG · 토큰 형식 = DTCG 2025.10.",
  ],
  [
    "규칙은 코드가 지킵니다",
    `컴포지션 린트 ${ruleCount}규칙과 렌더 검사가 화면이 시스템을 벗어나는 것을 막습니다.`,
  ],
]

/** 라이트 · 다크 두 장 중 지금 모드의 것(목록 미리보기와 같은 규칙 — showcase.css .sc-pv) */
function Shot({
  src,
  alt,
  w,
  h,
}: {
  src: string
  alt: string
  w: number
  h: number
}) {
  return (
    <span className="sc-pv">
      <Image
        unoptimized
        src={`${src}.png`}
        alt={alt}
        width={w}
        height={h}
        className="sc-pv-l"
      />
      <Image
        unoptimized
        src={`${src}-dark.png`}
        alt={alt}
        width={w}
        height={h}
        className="sc-pv-d"
      />
    </span>
  )
}

export function Home() {
  return (
    <div className="sc-home">
      <section className="sc-hero" aria-labelledby="hero-title">
        <Container>
          <Split layout="half">
            <Stack gap="card">
              <PageHead
                id="hero-title"
                title="웹과 어드민이 함께 쓰는 React 디자인 시스템"
                size="display"
                overline="kriedombu-ui 디자인 시스템"
                description="값은 Radix Themes, 쓰는 규칙은 Carbon, 동작은 WAI-ARIA APG를 따릅니다. 접근성은 WCAG 2.2 AA를 지킵니다. 화면은 색 · 밀도 · 배치만 고릅니다."
              />
              <Row gap="item" isWrap>
                <ButtonLink href="/get-started">시작하기</ButtonLink>
                <ButtonLink href="/components" variant="outline">
                  컴포넌트 보기
                </ButtonLink>
              </Row>
              <CodeBlock lang="sh">pnpm add kriedombu-ui</CodeBlock>
            </Stack>
            <figure className="sc-anno">
              <Stack gap="item">
                <div className="sc-anno-scene">
                  <Shot
                    src="/showcase/pv/hero"
                    alt="프로젝트 설정 화면 — 제목, 이름 필드, 공개 범위 선택, 알림 스위치, 취소와 저장 버튼"
                    w={HERO_W}
                    h={HERO_H}
                  />
                  {boxes.map((b, i) => (
                    <span
                      key={b.mark}
                      className="sc-anno-box"
                      aria-hidden="true"
                      style={{
                        left: `${((b.x - 4) / HERO_W) * 100}%`,
                        top: `${((b.y - 4) / HERO_H) * 100}%`,
                        width: `${((b.w + 8) / HERO_W) * 100}%`,
                        height: `${((b.h + 8) / HERO_H) * 100}%`,
                      }}
                    >
                      <span className="sc-anno-pin">{String(i + 1)}</span>
                    </span>
                  ))}
                </div>
                <NumberList
                  items={boxes.map((b) => (
                    <span key={b.mark}>
                      <Code>{b.mark}</Code>
                      {` — ${summaryOf(b.mark)}`}
                    </span>
                  ))}
                />
                <figcaption className="sc-src">
                  실제 컴포넌트를 렌더한 장면입니다. 번호 옆 설명은 각 컴포넌트
                  매니페스트의 「사용할 때」 글입니다.
                </figcaption>
              </Stack>
            </figure>
          </Split>
        </Container>
      </section>

      <Container>
        <Stack gap="section">
          <section aria-label="시스템 구성" className="sc-lift">
            <Columns count={3} kind="panel">
              {AREA_CARDS.map(([key, title, role, has, n]) => (
                <LinkCard
                  key={key}
                  href={`/${key}`}
                  title={title}
                  orientation="horizontal"
                  media={<span className="sc-diag">{DIAG[key]}</span>}
                  description={
                    <Stack gap="tight">
                      <span>{role}</span>
                      <span className="sc-src">{has}</span>
                      <span className="sc-src">{n}</span>
                    </Stack>
                  }
                />
              ))}
            </Columns>
          </section>

          <section>
            <Stack gap="card">
              <SectionHead
                title="누가 쓰나요"
                description="하는 일에 맞는 곳에서 시작합니다."
              />
              <Columns count={3} kind="panel">
                {WHO.map(([title, d, go, href]) => (
                  <LinkCard
                    key={title}
                    href={href}
                    title={title}
                    description={
                      <Stack gap="tight">
                        <span>{d}</span>
                        <span className="sc-src">{go}</span>
                      </Stack>
                    }
                  />
                ))}
              </Columns>
            </Stack>
          </section>

          <section>
            <Stack gap="card">
              <SectionHead
                title="원칙"
                description="이 시스템이 결정을 내리는 방법입니다."
              />
              <Columns count={3} kind="panel">
                {PRINCIPLES.map(([title, d], i) => (
                  <Stack gap="tight" key={title}>
                    <span className="sc-src">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <SectionHead level={3} title={title} />
                    <Prose>
                      <p>{d}</p>
                    </Prose>
                  </Stack>
                ))}
              </Columns>
            </Stack>
          </section>
        </Stack>
      </Container>

      <section className="sc-band">
        <Container>
          <Stack gap="card">
            <SectionHead
              title="활용 사례"
              description="이 시스템으로 만든 예시 화면입니다. 실제 서비스가 아닙니다."
              action={
                <ButtonLink
                  href="/templates#showcase"
                  variant="outline"
                  size="sm"
                >
                  모두 보기
                </ButtonLink>
              }
            />
            <CardGrid size="lg">
              {examples.pages.slice(0, 4).map((e) => (
                <LinkCard
                  key={e.slug}
                  href={`/examples/${e.slug}`}
                  title={e.title}
                  eyebrow={`${e.template} · ${e.frame}`}
                  media={
                    <Shot
                      src={`/showcase/pv/page-${e.slug}`}
                      alt=""
                      w={1280}
                      h={800}
                    />
                  }
                />
              ))}
            </CardGrid>
          </Stack>
        </Container>
      </section>
    </div>
  )
}
