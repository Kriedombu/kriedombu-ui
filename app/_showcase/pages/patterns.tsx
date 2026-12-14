// 패턴 10쪽 — 규칙 글은 패키지 문서(docs/composition · getting-started · checks) 그대로, 실물은 컴포넌트 목록의 미리보기 원본과 여기서 구성한 예
import { readFileSync } from "node:fs"
import path from "node:path"

import {
  Button,
  CodeBlock,
  Columns,
  EmptyState,
  ErrorState,
  Panel,
  Prose,
  Row,
  Split,
  Stack,
  TextLink,
} from "kriedombu-ui"

import { LAYOUT_RULES } from "../../(kui)/guide/data"
import { Ex, PartsTable, Pv, compose, type DocContent } from "../doc-kit"
import { FixedLive, QuickStartLive } from "../intro/live"
import { Md, cut, mdFor } from "../md"

const rule = (title: string) => {
  const r = LAYOUT_RULES.find((x) => x.title === title)
  if (!r) throw new Error(`배치 규칙 없음: ${title}`)
  return r
}
const Rules = ({ titles }: { titles: readonly string[] }) => (
  <Prose>
    <ul>
      {titles.map(rule).map((r) => (
        <li key={r.title}>
          <strong>{r.title}</strong>
          {` — ${r.text}`}
        </li>
      ))}
    </ul>
  </Prose>
)

const BAD = readFileSync(
  path.join(process.cwd(), "app/_showcase/intro/lint-bad.txt"),
  "utf8"
).trimEnd()
const GOOD = `import { Button, Columns, Panel } from "kriedombu-ui"

<Columns count={3}>
  <Panel title="저장">
    <Button>저장</Button>
  </Panel>
</Columns>`

const STACK_CODE = `import { Button, Panel, Row, Stack } from "kriedombu-ui"

<Stack gap="card">
  <Panel title="배송지">…</Panel>
  <Panel title="결제 수단">…</Panel>
  <Row gap="item" justify="end">
    <Button variant="outline">취소</Button>
    <Button>주문하기</Button>
  </Row>
</Stack>`

const COLUMNS_CODE = `import { Columns, Panel, Split } from "kriedombu-ui"

<Columns count={2}>
  <Panel title="주문자">…</Panel>
  <Panel title="받는 분">…</Panel>
</Columns>

<Split layout="aside">
  <Panel title="매출 추이">…</Panel>
  <Panel title="할 일">…</Panel>
</Split>`

const QUICK = `import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>`

export const PATTERNS: Record<string, () => DocContent> = {
  "": () =>
    compose(
      [
        {
          md: mdFor("/patterns"),
          after: {
            "parents-own-spacing": (
              <Ex code={STACK_CODE}>
                <Stack gap="card">
                  <Panel title="배송지" headingLevel={3}>
                    서울특별시 성동구 왕십리로 83-21
                  </Panel>
                  <Panel title="결제 수단" headingLevel={3}>
                    신용카드
                  </Panel>
                  <Row gap="item" justify="end">
                    <Button variant="outline">취소</Button>
                    <Button>주문하기</Button>
                  </Row>
                </Stack>
              </Ex>
            ),
          },
        },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="배치 컴포넌트"
              slugs={["container", "grid", "divider"]}
            />
          ),
        },
      ],
      "컴포넌트는 바깥 여백을 내지 않습니다. 형제 사이 간격은 부모인 배치 컴포넌트가 정합니다."
    ),
  "card-grid": () =>
    compose(
      [
        {
          md: mdFor("/patterns/card-grid"),
          after: { "card-grid": <Pv slug="product-card" /> },
        },
        {
          id: "rules",
          title: "배치 규칙",
          node: (
            <Rules
              titles={["카드 variant 둘", "카드 그림 비율은 그리드 하나"]}
            />
          ),
        },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="카드 그리드 컴포넌트"
              slugs={["grid", "product-card", "link-card", "photo"]}
            />
          ),
        },
      ],
      "카드의 variant와 그림 비율은 그리드 하나가 정하고, 안의 카드는 모두 따릅니다."
    ),
  columns: () =>
    compose(
      [
        {
          md: mdFor("/patterns/columns"),
          after: {
            "column-splits": (
              <Ex code={COLUMNS_CODE}>
                <Stack gap="card">
                  <Columns count={2}>
                    <Panel title="주문자" headingLevel={3}>
                      김서연 · 010-0000-0000
                    </Panel>
                    <Panel title="받는 분" headingLevel={3}>
                      주식회사 한빛 물류팀
                    </Panel>
                  </Columns>
                  <Split layout="aside">
                    <Panel title="매출 추이" headingLevel={3}>
                      본문 영역입니다. 남는 너비를 모두 씁니다.
                    </Panel>
                    <Panel title="할 일" headingLevel={3}>
                      사이드 영역입니다. 너비가 정해져 있습니다.
                    </Panel>
                  </Split>
                </Stack>
              </Ex>
            ),
          },
        },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="열 나눔 컴포넌트"
              slugs={["grid", "split-pane"]}
            />
          ),
        },
      ],
      "같은 너비 열은 Columns, 본문과 사이드 영역은 Split입니다. 비율 열은 두지 않습니다."
    ),
  compound: () =>
    compose(
      [
        { md: mdFor("/patterns/compound") },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="컴파운드 컴포넌트"
              slugs={["side-nav", "admin-frame"]}
            />
          ),
        },
      ],
      "점으로 부르는 하위 컴포넌트는 서버 컴포넌트에서 쓸 수 없습니다. 같은 컴포넌트를 이름으로 import합니다."
    ),
  forms: () =>
    compose(
      [
        {
          id: "basic",
          title: "폼 하나",
          description:
            "FormFrame이 필드 사이 간격 · 버튼 자리 · 검사 오류 때 포커스를 맡습니다. 아래에서 빈 채로 저장을 눌러 보십시오.",
          node: (
            <Ex code={QUICK}>
              <QuickStartLive />
            </Ex>
          ),
        },
        {
          id: "rules",
          title: "배치 규칙",
          node: (
            <Rules
              titles={[
                "필드 너비는 셋",
                "폼은 한 줄에 필드 하나를 권장",
                "오류 글은 도움말 위치",
              ]}
            />
          ),
        },
        {
          id: "failures",
          title: "실패를 보이는 위치",
          node: (
            <Prose>
              <p>
                칸 검사 오류는 칸 아래에, 저장 실패는 폼 위 얼럿에 보입니다. 친
                값은 그대로 둡니다. 전체 표는{" "}
                <TextLink href="/patterns/errors#where-failures-show">
                  오류 › Where failures show
                </TextLink>
                에 있습니다.
              </p>
            </Prose>
          ),
        },
        { md: mdFor("/patterns/forms") },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="폼 컴포넌트"
              slugs={[
                "form-frame",
                "field",
                "text-area",
                "error-summary",
                "save-form",
                "form-dialog",
                "leave-guard",
                "form-page",
              ]}
            />
          ),
        },
      ],
      "값을 받아 저장하는 화면의 구성입니다."
    ),
  lists: () =>
    compose(
      [
        {
          id: "table",
          title: "표",
          description: "같은 종류의 객체 여럿을 줄로 보이고 고릅니다.",
          node: <Pv slug="data-table" />,
        },
        {
          id: "list",
          title: "목록",
          description: "열이 필요 없는 줄 목록입니다.",
          node: <Pv slug="list" />,
        },
        {
          id: "paging",
          title: "페이지 이동",
          node: <Pv slug="pagination" />,
        },
        {
          id: "page",
          title: "목록 화면",
          node: (
            <Prose>
              <p>
                목록 화면 전체(헤더 · 필터 · 표나 카드 그리드 · 페이지 이동)는
                페이지 템플릿{" "}
                <TextLink href="/templates/list-page">ListPage</TextLink>가
                놓습니다. 목록 옆에서 상세를 함께 보면{" "}
                <TextLink href="/templates/list-detail-page">
                  ListDetailPage
                </TextLink>
                입니다.
              </p>
            </Prose>
          ),
        },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="목록 컴포넌트"
              slugs={[
                "data-table",
                "list",
                "line-card",
                "pagination",
                "list-query",
                "editable-table",
                "list-page",
                "list-detail-page",
              ]}
            />
          ),
        },
      ],
      "여러 항목을 보이고, 찾고, 고르는 화면의 구성입니다."
    ),
  filters: () =>
    compose(
      [
        {
          id: "bar",
          title: "필터 영역",
          node: <Pv slug="filter" />,
        },
        {
          id: "chips",
          title: "건 필터 보이기",
          node: <Pv slug="filter-chips" />,
        },
        { md: mdFor("/patterns/filters") },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="필터 컴포넌트"
              slugs={[
                "filter",
                "filter-chips",
                "search-field",
                "status-tabs",
                "list-query",
              ]}
            />
          ),
        },
      ],
      "목록을 좁히는 필터의 자리와, 좁은 화면에서 드로어로 옮기는 기준입니다."
    ),
  "empty-states": () =>
    compose(
      [
        {
          id: "first",
          title: "아직 아무것도 없을 때",
          description: "무엇이 놓일 자리인지와 첫 일을 함께 알립니다.",
          node: (
            <Ex>
              <EmptyState
                title="등록한 상품이 없습니다"
                description="상품을 등록하면 이 목록에 보입니다."
                level={3}
              >
                <Button>상품 등록</Button>
              </EmptyState>
            </Ex>
          ),
        },
        {
          id: "line",
          title: "패널 · 표 안의 한 줄",
          description: "서피스 안에서는 한 줄 variant를 씁니다.",
          node: (
            <Ex>
              <Panel title="최근 주문" headingLevel={3}>
                <EmptyState
                  variant="line"
                  title="최근 7일 동안 주문이 없습니다"
                  level={4}
                />
              </Panel>
            </Ex>
          ),
        },
        {
          id: "vs-error",
          title: "빈 상태와 오류는 다릅니다",
          node: (
            <Prose>
              <p>
                불러오지 못한 것은 빈 상태가 아니라{" "}
                <TextLink href="/patterns/errors">오류</TextLink>입니다.
                「없음」과 「실패」를 같은 화면으로 보이지 않습니다.
              </p>
            </Prose>
          ),
        },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="빈 상태 컴포넌트"
              slugs={["empty-state", "error-state", "skeleton"]}
            />
          ),
        },
      ],
      "보일 항목이 없을 때의 화면입니다."
    ),
  errors: () =>
    compose(
      [
        {
          id: "block",
          title: "패널 하나가 실패할 때",
          description: "실패한 패널만 바뀌고 페이지의 나머지는 그대로입니다.",
          node: (
            <Ex>
              <Panel title="최근 주문" headingLevel={3}>
                <ErrorState
                  variant="block"
                  title="이 패널을 불러오지 못했습니다"
                  level={4}
                />
              </Panel>
            </Ex>
          ),
        },
        { md: mdFor("/patterns/errors") },
        {
          id: "parts",
          title: "쓰는 컴포넌트",
          node: (
            <PartsTable
              label="오류 컴포넌트"
              slugs={[
                "error-state",
                "error-summary",
                "alert",
                "command-result",
                "toast",
                "plain-frame",
              ]}
            />
          ),
        },
      ],
      "실패를 어디에 어떻게 보이는지와, 앱 루트에 두는 Next 오류 파일 셋입니다."
    ),
  lint: () => {
    const blocks = cut("checks.md", "composition-lint", { shift: 1 }).filter(
      (b) => !(b.t === "h" && b.level < 2)
    )
    return compose(
      [
        {
          id: "example",
          title: "어긴 코드와 고친 코드",
          description:
            "직접 짠 그리드 · 손으로 만든 서피스 · 컴포넌트에 전달한 className이 린트에 걸립니다. 메시지마다 대신 쓸 컴포넌트가 나옵니다.",
          node: (
            <Stack gap="item">
              <CodeBlock lang="tsx">{BAD}</CodeBlock>
              <CodeBlock lang="tsx">{GOOD}</CodeBlock>
              <Ex note="고친 코드를 그린 것">
                <FixedLive />
              </Ex>
            </Stack>
          ),
        },
        {
          id: "rules",
          title: "규칙과 붙이는 법",
          node: (
            <Md
              blocks={blocks.map((b) => (b.t === "h" ? { ...b, level: 3 } : b))}
            />
          ),
        },
        {
          id: "more",
          title: "다른 검사",
          node: (
            <Prose>
              <p>
                커밋 전의 컴포지션 검사와 앱을 띄운 뒤의 렌더 검사는{" "}
                <TextLink href="/get-started/checks">검사 도구</TextLink>에
                있습니다.
              </p>
            </Prose>
          ),
        },
      ],
      "앱의 ESLint에 붙이는 17규칙입니다. 규칙을 어긴 코드를 쓸 때 바로 알립니다."
    )
  },
}
