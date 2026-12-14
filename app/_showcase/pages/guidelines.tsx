// 가이드라인 5쪽 — 접근성 · 설계 원칙은 패키지 문서(docs/support · intro), 정한 기준 · 기여는 가이드 자료(app/(kui)/guide/data.ts), 문구는 패키지 기본 글(components/copy/ko.ts)
import { readFileSync } from "node:fs"
import path from "node:path"

import { CodeBlock, Disclosure, Prose, TextLink } from "kriedombu-ui"

import {
  DEPRECATE,
  NEW_PART,
  PALETTE_NEW_BRAND,
  PALETTE_NEW_ROLE,
  PART_QUESTIONS,
  PART_SOURCES,
  VERSION_RULES,
} from "../../(kui)/guide/data"
import { Lines, Table, compose, type DocContent } from "../doc-kit"
import { mdFor } from "../md"

/** 가이드 자료의 「n절」 가리킴은 이 사이트에 없는 자리라 뺀다 */
const plain = (t: string) =>
  t
    .replace(/\(\d절\)/g, "")
    .replace(
      "명령은 6절 9, 코드는 아래",
      "명령은 「테마 적용」 문서, 코드는 아래"
    )
    .replace("3절처럼 ", "")

/** 패키지 기본 글(한국어 한 세트)에서 글 값만 — [열쇠, 글]. 값에 따라 바뀌는 글(함수)은 뺀다 */
function defaultCopy(): [string, string][] {
  const src = readFileSync(
    path.join(process.cwd(), "components/copy/ko.ts"),
    "utf8"
  )
  const lines = src.slice(src.indexOf("export const ko")).split("\n")
  const at: string[] = []
  const out: [string, string][] = []
  for (const l of lines) {
    let m = l.match(/^\s*(\w+): \{ (.*) \},?$/)
    if (m) {
      for (const kv of m[2].matchAll(/(\w+): "([^"]*)"/g))
        out.push([[...at, m[1], kv[1]].join("."), kv[2]])
      continue
    }
    m = l.match(/^\s*(\w+): \{$/)
    if (m) {
      at.push(m[1])
      continue
    }
    if (/^\s*\},?$/.test(l)) {
      at.pop()
      continue
    }
    m = l.match(/^\s*(\w+): "([^"]*)",?$/)
    if (m) out.push([[...at, m[1]].join("."), m[2]])
  }
  return out
}

export const GUIDELINES: Record<string, () => DocContent> = {
  "": () =>
    compose(
      [
        { md: mdFor("/guidelines") },
        {
          id: "per-component",
          title: "컴포넌트마다",
          node: (
            <Prose>
              <p>
                컴포넌트마다의 키보드 조작과 스크린 리더가 읽는 이름은 그
                컴포넌트 문서의 「접근성」 절에 있습니다(예:{" "}
                <TextLink href="/components/button#accessibility">
                  Button
                </TextLink>
                ).
              </p>
            </Prose>
          ),
        },
      ],
      "컴포넌트는 WCAG 2.2 AA 기준으로 테스트합니다. 적합성 선언은 아닙니다."
    ),
  principles: () =>
    compose(
      [{ md: mdFor("/guidelines/principles") }],
      "이 시스템이 무엇을 정하고 무엇을 화면에 맡기는지입니다."
    ),
  standards: () =>
    compose(
      [
        {
          id: "sources",
          title: "따르는 레퍼런스",
          description: "값과 규칙은 지어내지 않고 레퍼런스에서 고릅니다.",
          node: (
            <Table
              label="따르는 레퍼런스"
              head={["무엇", "따르는 것", "쓰는 방식"]}
              rows={PART_SOURCES.map((s) => [s.what, s.from, s.note])}
            />
          ),
        },
        {
          id: "new-brand",
          title: "새 브랜드 색",
          node: (
            <>
              <Lines items={PALETTE_NEW_BRAND.steps.map(plain)} ordered />
              <CodeBlock lang={PALETTE_NEW_BRAND.lang}>
                {PALETTE_NEW_BRAND.code}
              </CodeBlock>
            </>
          ),
        },
        {
          id: "new-role",
          title: "새 색 역할",
          description: PALETTE_NEW_ROLE.when,
          node: <Lines items={PALETTE_NEW_ROLE.steps} ordered />,
        },
        {
          id: "versions",
          title: "버전",
          node: (
            <>
              <Table
                label="버전 규칙"
                head={["자리", "올리는 때(1.0부터)"]}
                rows={VERSION_RULES.map((v) => [v.part, v.when])}
              />
              <Lines items={DEPRECATE} />
              <Prose>
                <p>
                  지금(0.x)의 약속은{" "}
                  <TextLink href="/get-started/support#versioning">
                    지원 · 버전
                  </TextLink>
                  에 있습니다.
                </p>
              </Prose>
            </>
          ),
        },
      ],
      "값 · 규칙 · 동작 · 접근성 · 토큰 형식을 어디에서 가져왔고, 넓힐 때 어떻게 정하는지입니다."
    ),
  writing: () => {
    const copy = defaultCopy()
    return compose(
      [
        {
          id: "tone",
          title: "말투",
          node: (
            <Lines
              items={[
                "합니다체로 씁니다(「저장했습니다」 · 「선택해 주십시오」).",
                "물결표(~)를 쓰지 않습니다.",
                "값이 없는 자리는 「—」로 보입니다.",
              ]}
            />
          ),
        },
        { md: mdFor("/guidelines/writing") },
        {
          id: "defaults",
          title: "기본 글",
          description: `컴포넌트 안의 글 가운데 글 값 ${copy.length}개입니다. 값에 따라 바뀌는 글(개수 · 이름이 들어가는 문장)은 이 표에서 뺐습니다.`,
          node: (
            <Disclosure title={`기본 글 ${copy.length}개 보기`}>
              <Table
                label="패키지 기본 글"
                head={["열쇠", "글"]}
                rows={copy.map(([k, v]) => [
                  <code key="k">{k}</code>,
                  v || "(빈 글)",
                ])}
              />
            </Disclosure>
          ),
        },
      ],
      "컴포넌트 안의 글은 한국어 한 세트가 기본이고, 앱이 바꿀 글만 바꿉니다."
    )
  },
  contributing: () =>
    compose(
      [
        { md: mdFor("/guidelines/contributing") },
        {
          id: "where",
          title: "새 컴포넌트를 만드는 위치",
          node: <Lines items={NEW_PART} />,
        },
        {
          id: "questions",
          title: "새 컴포넌트가 필요할 때 묻는 순서",
          node: <Lines items={PART_QUESTIONS.map(plain)} ordered />,
        },
      ],
      "이 레포에서 개발하고, 컴포넌트를 더하는 순서입니다."
    ),
}
