// 시작하기 6쪽 — 글은 패키지 문서(docs/intro · getting-started · theming · checks · ai-agents · support) 그대로, 옆에 실제로 그려지는 예
import { readFileSync } from "node:fs"
import path from "node:path"

import { CodeBlock, Prose, TextLink } from "kriedombu-ui"

import { compose, type DocContent } from "../doc-kit"
import { ScopeLive, ThemeLive } from "../doc-live"
import { mdFor } from "../md"

const buttonManifest = () => {
  const m = JSON.parse(
    readFileSync(
      path.join(process.cwd(), "components/manifest/components/Button.json"),
      "utf8"
    )
  ) as Record<string, unknown>
  const pick = (
    [
      "name",
      "import",
      "summary",
      "avoid",
      "layer",
      "allowedIn",
      "mustNotContain",
      "replaces",
    ] as const
  ).map((k) => [k, m[k]])
  return JSON.stringify(Object.fromEntries(pick), null, 2)
}

export const GET_STARTED: Record<string, () => DocContent> = {
  "": () =>
    compose(
      [
        { md: mdFor("/get-started") },
        {
          id: "next",
          title: "다음",
          node: (
            <Prose>
              <ul>
                <li>
                  <TextLink href="/get-started/install">설치</TextLink> — 새
                  Next 앱에 붙이는 다섯 단계
                </li>
                <li>
                  <TextLink href="/guidelines/principles">설계 원칙</TextLink> —
                  시스템이 정하는 것과 화면이 고르는 것
                </li>
                <li>
                  <TextLink href="/components">컴포넌트</TextLink> ·{" "}
                  <TextLink href="/templates">템플릿</TextLink>
                </li>
              </ul>
            </Prose>
          ),
        },
      ],
      "웹과 어드민이 함께 쓰는 React 디자인 시스템 패키지입니다."
    ),
  install: () =>
    compose(
      [
        { md: mdFor("/get-started/install") },
        {
          id: "next",
          title: "다음",
          node: (
            <Prose>
              <ul>
                <li>
                  <TextLink href="/patterns/errors">오류 화면</TextLink> — 앱
                  루트에 두는 Next 오류 파일 셋
                </li>
                <li>
                  <TextLink href="/patterns">컴포넌트 컴포지션</TextLink>
                </li>
                <li>
                  <TextLink href="/templates">템플릿 선택</TextLink>
                </li>
                <li>
                  <TextLink href="/get-started/theming">
                    내 테마 만들기
                  </TextLink>
                </li>
              </ul>
            </Prose>
          ),
        },
      ],
      "새 Next 앱에 kriedombu-ui를 붙이는 순서입니다."
    ),
  theming: () =>
    compose(
      [
        {
          md: mdFor("/get-started/theming"),
          after: {
            "create-your-theme": <ThemeLive />,
            scope: <ScopeLive />,
          },
        },
        {
          id: "more",
          title: "더 보기",
          node: (
            <Prose>
              <ul>
                <li>
                  <TextLink href="/foundations">색 역할</TextLink> — 테마가
                  만드는 역할 이름과 지금 값
                </li>
                <li>
                  <TextLink href="/guidelines/writing">문구</TextLink> —
                  컴포넌트 안의 글 변경
                </li>
              </ul>
            </Prose>
          ),
        },
      ],
      "시드 색 하나로 라이트와 다크 한 세트를 만들고, 화면 한 영역의 밀도 · radius · 모드를 바꿉니다."
    ),
  checks: () =>
    compose(
      [{ md: mdFor("/get-started/checks") }],
      "규칙을 어긴 곳을 코드를 쓸 때 · 커밋 전 · 앱을 띄운 뒤 세 단계에서 잡습니다."
    ),
  "ai-agents": () =>
    compose(
      [
        {
          md: mdFor("/get-started/ai-agents"),
          after: {
            "component-manifest": (
              <>
                <Prose>
                  <p>
                    아래는 패키지에 든 <code>Button</code> 매니페스트에서 속성 ·
                    코드 예를 뺀 나머지입니다.
                  </p>
                </Prose>
                <CodeBlock lang="json">{buttonManifest()}</CodeBlock>
              </>
            ),
          },
        },
      ],
      "에이전트가 이 패키지로 화면을 구성할 때 읽는 자료와, 어기면 걸리는 장치입니다."
    ),
  support: () =>
    compose(
      [
        { md: mdFor("/get-started/support") },
        {
          id: "accessibility",
          title: "접근성",
          node: (
            <Prose>
              <p>
                접근성 테스트 범위와 스크린 리더로 확인한 것은{" "}
                <TextLink href="/guidelines">가이드라인 › 접근성</TextLink>에
                있습니다.
              </p>
            </Prose>
          ),
        },
      ],
      "테스트한 브라우저와 버전 규칙입니다."
    ),
}
