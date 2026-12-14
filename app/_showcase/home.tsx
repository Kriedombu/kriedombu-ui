// 소개 페이지(공개 빌드의 /) — kriedombu-ui가 어떤 디자인 시스템인지 한 페이지로 보인다(결정 219).
// 그림을 쓰지 않는다: 보이는 것은 모두 패키지의 실제 컴포넌트이고, 수 · 버전 · 값은 저장소 파일(레지스트리 · tokens.json · 린트 규칙 · package.json)에서 읽는다.
// 섹션: 첫 화면(실물 판) → 파운데이션(토큰 장부) → 컴포넌트(무대) → 테마와 밀도(나란히) → 패턴과 예제(예제 페이지) → 구현(코드 옆 결과) → 저장소
import { readFileSync } from "node:fs"
import path from "node:path"
import type { ReactNode } from "react"
import { GitBranch } from "lucide-react"

import {
  AnchorNav,
  ButtonLink,
  Code,
  CodeBlock,
  Container,
  TextLink,
} from "kriedombu-ui"
import tokens from "kriedombu-ui/tokens.json"

import examples from "../../examples/examples.json"
import pkg from "../../package.json"
import SEEDS from "../_themes/seeds.json"
import { Board } from "./intro/board"
import { Foundations } from "./intro/foundations"
import { FixedLive, LiveBox, QuickStartLive } from "./intro/live"
import { Patterns, type ExamplePage } from "./intro/patterns"
import { PlayPage, PlayProvider } from "./intro/play"
import { Stage } from "./intro/stage"
import { Themes } from "./intro/themes"
import { ALL_MANIFESTS } from "./manifest"
import { COMPONENTS, COMPONENT_GROUPS, TEMPLATES } from "./site"
import "./intro/intro.css"

const REPO = "https://github.com/Kriedombu/kriedombu-ui-readme-preview"
const read = (...p: string[]) =>
  readFileSync(path.join(process.cwd(), ...p), "utf8")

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
  const src = read("components", "lint", "rules.ts")
  const body = src.slice(src.indexOf("export const RULES"))
  return (body.slice(0, body.indexOf("\n}")).match(/^\s+"[\w-]+":/gm) ?? [])
    .length
})()

const dep = pkg.peerDependencies as Record<string, string>
const summaryOf = (name: string) =>
  ALL_MANIFESTS.find((m) => m.name === name)?.summary ?? ""
const frameSlug = (name: string) =>
  examples.frames.find((f) => f.template === name)?.slug ?? ""

const PAGES: ExamplePage[] = examples.pages.map((p) => ({
  ...p,
  frameSlug: frameSlug(p.frame),
  summary: summaryOf(p.template),
}))

const SECTIONS = [
  { id: "foundations", label: "파운데이션" },
  { id: "components", label: "컴포넌트" },
  { id: "themes", label: "테마와 밀도" },
  { id: "patterns", label: "패턴과 예제" },
  { id: "implementation", label: "구현" },
  { id: "repository", label: "저장소" },
]

/** 린트가 막는 위반 예 — 그리지 않고 글로만 보인다. 코드 파일 밖(txt)에 둔다: 오버라이드 검사가 코드 파일의 글을 훑기 때문 */
const BAD = read("app", "_showcase", "intro", "lint-bad.txt").trimEnd()
const GOOD = `import { Button, Columns, Panel } from "kriedombu-ui"

<Columns count={3}>
  <Panel title="저장">
    <Button>저장</Button>
  </Panel>
</Columns>`
/** 위 코드에 pnpm lint가 낸 줄(2026-12-14 실행 — 규칙 이름 · 메시지 앞부분) */
const LINT: readonly [string, string, string][] = [
  [
    "3:1",
    "kui/no-hand-grid",
    "직접 만든 그리드 <div>(grid-cols-3) — 카드 줄은 CardGrid, 열 나눔은 Columns · Split · SplitPane",
  ],
  [
    "5:13",
    "kui/no-restyle",
    "kriedombu-ui 컴포넌트 Button에 className를 전달하지 않습니다 — 모양은 컴포넌트가 정합니다",
  ],
  [
    "5:43",
    "kui/no-restyle",
    "kriedombu-ui 컴포넌트 Button에 style를 전달하지 않습니다 — 모양은 컴포넌트가 정합니다",
  ],
  [
    "5:52",
    "kui/no-raw-colors",
    "style.background에 하드코딩 색 — 색은 테마 역할 var(--역할)로 씁니다",
  ],
]

const QUICK = `import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>`

/** 무엇이 어디서 오는가 — README · docs/intro.md의 구분 */
const ORIGIN: readonly {
  title: string
  note: string
  rows: readonly [string, string][]
}[] = [
  {
    title: "기반 라이브러리에서 받는 것",
    note: "바퀴를 다시 만들지 않습니다.",
    rows: [
      [`HeroUI ${dep["@heroui/react"]}`, "컴포넌트의 바탕 구현"],
      [`react-aria ${dep["react-aria"]}`, "키보드 · 포커스 · 스크린 리더 동작"],
      [`Tailwind CSS ${dep.tailwindcss}`, "스타일 엔진 · 캐스케이드 레이어"],
      ["Radix 색 스케일", "색 값의 원본(12단계 스케일)"],
    ],
  },
  {
    title: "kriedombu-ui가 정한 규칙",
    note: "값과 선택지를 닫아 둡니다.",
    rows: [
      ["색 역할", "컴포넌트는 값이 아니라 역할을 읽습니다"],
      [`토큰 ${tokenCount}개`, "크기 · 간격 · radius · 모션(DTCG 2025.10)"],
      ["밀도 3 · radius 2", "화면은 하나씩만 선택합니다"],
      ["화면이 고르는 것", "색 값 · 밀도 · 배치 — 그 밖은 시스템이 정합니다"],
    ],
  },
  {
    title: "직접 구현한 것",
    note: "규칙을 문서가 아니라 코드로 둡니다.",
    rows: [
      ["테마 생성기", "시드 색 하나 → 라이트 · 다크 한 벌 · 대비 검사"],
      [
        `템플릿 ${TEMPLATES.length}개`,
        `셸 ${examples.frames.length} · 페이지 ${examples.pages.length} — 영역이 닫혀 있고 데이터만 받습니다`,
      ],
      [
        `컴포지션 린트 ${ruleCount}규칙`,
        "모양 덮어쓰기 · 직접 짠 그리드 · 하드코딩 색을 막습니다",
      ],
      [
        "렌더 검사 · 매니페스트",
        "그려진 화면을 검사하고, AI 에이전트가 같은 규칙을 읽습니다",
      ],
    ],
  },
]

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="in-sec" aria-labelledby={id}>
      <Container>
        <div className="in-sec-h">
          <h2 id={id} className="in-h2" tabIndex={-1}>
            {title}
          </h2>
          <p className="in-sec-d">{description}</p>
        </div>
        {children}
      </Container>
    </section>
  )
}

export function Home() {
  return (
    <PlayProvider>
      <PlayPage>
        <section className="in-hero" aria-labelledby="intro-title">
          <Container>
            <div className="in-hero-t">
              <p className="in-over">
                kriedombu-ui <span>v{pkg.version}</span>
              </p>
              <h1 id="intro-title" className="in-h1">
                규칙을 코드로 지키게 하는 React 디자인 시스템
              </h1>
              <p className="in-lead">
                웹과 어드민이 함께 쓰는 컴포넌트 · 템플릿 · 토큰을 한 패키지로
                냅니다. 화면이 고르는 것은 색 · 밀도 · 배치뿐이고, 그 밖은
                컴포지션 린트와 렌더 검사가 지킵니다.
              </p>
              <div className="in-hero-a">
                <ButtonLink
                  href={REPO}
                  target="_blank"
                  startIcon={<GitBranch />}
                >
                  GitHub 저장소
                </ButtonLink>
                <ButtonLink href="/get-started" variant="outline">
                  시작하기
                </ButtonLink>
              </div>
            </div>
            <Board />
            <p className="in-cap">
              위 판은 그림이 아니라 패키지의 컴포넌트 그대로입니다. 설정을
              바꾸면 같은 컴포넌트가 다른 토큰 값으로 다시 그려집니다.
            </p>
          </Container>
        </section>

        <div className="in-nav">
          <Container>
            <AnchorNav label="이 페이지의 섹션" items={SECTIONS} />
          </Container>
        </div>

        <Section
          id="foundations"
          title="파운데이션"
          description="색 · 글 · 크기 · radius는 모두 토큰에서 나옵니다. 장부의 줄을 고르면 그 토큰이 닿는 자리가 옆 컴포넌트에 표시됩니다."
        >
          <Foundations />
        </Section>

        <Section
          id="components"
          title="컴포넌트"
          description={`${COMPONENTS.length}개 가운데 묶음마다 대표만 놓았습니다. 모두 누르고 입력할 수 있는 실제 컴포넌트입니다.`}
        >
          <Stage
            groups={COMPONENT_GROUPS.map((g) => [g.name, g.items.length])}
          />
        </Section>

        <Section
          id="themes"
          title="테마와 밀도"
          description="화면이 고르는 것은 테마 하나 · 밀도 하나 · radius 하나입니다. 같은 코드가 설정에 따라 어떻게 달라지는지 나란히 놓았습니다."
        >
          <Themes />
        </Section>

        <Section
          id="patterns"
          title="패턴과 예제"
          description={`페이지는 템플릿에서 시작합니다. 셸 템플릿 ${examples.frames.length}개와 페이지 템플릿 ${examples.pages.length}개가 영역을 정해 두고, 앱은 데이터만 넣습니다. 아래는 패키지에 함께 실리는 예제 페이지입니다.`}
        >
          <Patterns pages={PAGES} />
        </Section>

        <Section
          id="implementation"
          title="구현"
          description="기반 라이브러리 위에 규칙을 얹고, 그 규칙을 린트와 검사로 지킵니다."
        >
          <div className="in-impl">
            <div className="in-origin">
              {ORIGIN.map((o) => (
                <div key={o.title} className="in-origin-c">
                  <h3 className="in-h3">{o.title}</h3>
                  <p className="in-note">{o.note}</p>
                  <dl>
                    {o.rows.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>

            <div className="in-pair">
              <div className="in-pair-h">
                <h3 className="in-h3">쓰는 코드와 그 결과</h3>
                <p className="in-note">
                  README의 코드 그대로입니다. 문서의 코드 예는 게이트가
                  컴파일하고 린트합니다.
                </p>
              </div>
              <div className="in-pair-code">
                <CodeBlock lang="tsx">{QUICK}</CodeBlock>
              </div>
              <LiveBox>
                <QuickStartLive />
              </LiveBox>
            </div>

            <div className="in-pair">
              <div className="in-pair-h">
                <h3 className="in-h3">규칙을 벗어난 코드는 린트가 막습니다</h3>
                <p className="in-note">
                  컴포넌트 모양을 덮어쓰거나 그리드를 직접 짜면{" "}
                  <Code>pnpm lint</Code>가 실패하고, 메시지가 대신 쓸 것을 알려
                  줍니다.
                </p>
              </div>
              <div className="in-pair-code">
                <CodeBlock lang="tsx">{BAD}</CodeBlock>
                <ul className="in-lint" aria-label="린트 결과">
                  {LINT.map(([at, rule, msg]) => (
                    <li key={at}>
                      <span className="in-lint-at">{at}</span>
                      <span className="in-lint-m">{msg}</span>
                      <code className="in-lint-r">{rule}</code>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="in-pair-code">
                <CodeBlock lang="tsx">{GOOD}</CodeBlock>
                <LiveBox>
                  <FixedLive />
                </LiveBox>
              </div>
            </div>
          </div>
        </Section>

        <Section
          id="repository"
          title="저장소"
          description="문서와 변경 기록은 GitHub에 공개되어 있습니다."
        >
          <dl className="in-repo">
            <div>
              <dt>GitHub</dt>
              <dd>
                <TextLink href={REPO} isExternal>
                  Kriedombu/kriedombu-ui-readme-preview
                </TextLink>
                <span className="in-note">
                  README · 문서 · 변경 기록이 공개된 저장소입니다. 패키지 소스
                  저장소는 비공개입니다.
                </span>
              </dd>
            </div>
            <div>
              <dt>README</dt>
              <dd>
                <TextLink href={`${REPO}#readme`} isExternal>
                  소개 · 문서 목차 · Quick start
                </TextLink>
              </dd>
            </div>
            <div>
              <dt>설치</dt>
              <dd>
                <CodeBlock lang="sh">{`pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v${pkg.version}`}</CodeBlock>
                <span className="in-note">
                  버전 태그에서 받습니다. 소스 저장소를 읽을 수 있는 GitHub
                  계정이 필요합니다. 설정 순서는{" "}
                  <TextLink href="/get-started">시작하기</TextLink>에 있습니다.
                </span>
              </dd>
            </div>
            <div>
              <dt>요구 환경</dt>
              <dd>
                {`React ${dep.react} · HeroUI ${dep["@heroui/react"]} · Tailwind CSS ${dep.tailwindcss} · Next.js ${dep.next}(선택)`}
              </dd>
            </div>
            <div>
              <dt>라이선스</dt>
              <dd>
                <TextLink href={`${REPO}/blob/main/LICENSE`} isExternal>
                  MIT
                </TextLink>
              </dd>
            </div>
            <div>
              <dt>변경 기록</dt>
              <dd>
                <TextLink href={`${REPO}/blob/main/CHANGELOG.md`} isExternal>
                  v{pkg.version} — CHANGELOG
                </TextLink>
              </dd>
            </div>
            <div>
              <dt>시드 테마</dt>
              <dd>
                <Code>npx kriedombu-ui theme --seed &quot;#2d76c5&quot;</Code>
                <span className="in-note">
                  이 페이지의 시드 테마 {SEEDS.length}개도 같은 생성기로
                  만들었습니다.
                </span>
              </dd>
            </div>
          </dl>
        </Section>
      </PlayPage>
    </PlayProvider>
  )
}
