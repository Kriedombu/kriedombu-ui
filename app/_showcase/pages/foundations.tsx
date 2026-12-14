// 파운데이션 6쪽 — 값은 토큰 파일(components/tokens/tokens.json · DTCG)에서 읽고, 색은 고른 테마에서 실제 값을 읽는다. 이름 · 쓰는 곳은 가이드 자료(app/(kui)/guide/data.ts)
import { Code, PageHead, Prose, Row, Stack, TextLink } from "kriedombu-ui"

import {
  DENSITY_ROWS,
  DISPLAY_NOTE,
  DISPLAY_STEPS,
  EASE_ROWS,
  MOTION_ROWS,
  PALETTE_RULES,
  RADIUS_ROWS,
  ROLE_GROUPS,
  TYPE_STEPS,
} from "../../(kui)/guide/data"
import {
  DENSITIES,
  Ex,
  Lines,
  Table,
  V,
  compose,
  tokenNames,
  tokenText,
  type DocContent,
} from "../doc-kit"
import { AxisLive, MotionDemo, RoleTable, ThemeLive } from "../doc-live"

const byDensity = (name: string) =>
  DENSITIES.map((d) => tokenText("density", d.id, name))
const DENSITY_HEAD = ["토큰", ...DENSITIES.map((d) => d.label)]
const LABEL: Record<string, string> = Object.fromEntries(
  DENSITY_ROWS.map((r) => [r.token, r.label])
)

/** 밀도 토큰 33 — 이름 앞머리로 묶음 */
const DENSITY_GROUPS: readonly {
  title: string
  match: (n: string) => boolean
}[] = [
  { title: "컨트롤(버튼)", match: (n) => n.startsWith("c-") },
  { title: "입력 칸", match: (n) => n.startsWith("i-") },
  { title: "글", match: (n) => /^(t|s|b|x)(-lh)?$/.test(n) },
  {
    title: "카드 · 표 행",
    match: (n) => n === "card-p" || n.startsWith("row-"),
  },
  { title: "칩 · 배지", match: (n) => n.startsWith("ch-") },
  { title: "사이 간격", match: (n) => ["k", "sec", "gut", "dlg"].includes(n) },
]

const GAPS = ["none", "tight", "item", "card", "section"] as const

export const FOUNDATIONS: Record<string, () => DocContent> = {
  "": () =>
    compose(
      [
        {
          id: "try",
          title: "테마를 바꿔 보기",
          description:
            "테마를 고르면 아래 표의 「지금 값」과 사이트의 모든 예제가 함께 바뀝니다. 모드는 라이트 · 다크입니다.",
          node: <ThemeLive />,
        },
        ...ROLE_GROUPS.map((g, i) => ({
          id: `roles-${i + 1}`,
          title: g.title,
          description: g.note,
          node: <RoleTable label={`${g.title} 색 역할`} roles={g.roles} />,
        })),
        {
          id: "rules",
          title: "시드 색에서 역할 색을 만드는 규칙",
          node: (
            <>
              <Lines items={PALETTE_RULES} />
              <Prose>
                <p>
                  내 테마를 만드는 명령과 코드는{" "}
                  <TextLink href="/get-started/theming">테마 적용</TextLink>에
                  있습니다.
                </p>
              </Prose>
            </>
          ),
        },
      ],
      "색은 색 이름이 아니라 역할로 씁니다. 테마가 시드 색 하나에서 라이트 · 다크의 역할 값을 함께 만들고, 컴포넌트 CSS는 역할 이름만 씁니다."
    ),
  typography: () =>
    compose(
      [
        {
          id: "font",
          title: "글꼴",
          node: (
            <Prose>
              <p>
                본문 글꼴은 Pretendard 1.3.9(가변 글꼴)입니다. 패키지가 글꼴
                파일을 싣지 않고, 앱이 <Code>next/font/local</Code>로 불러와{" "}
                <Code>--kui-font-body</Code>에 겁니다. 방법은{" "}
                <TextLink href="/get-started/install#font-pretendard">
                  설치 › Font: Pretendard
                </TextLink>
                에 있습니다.
              </p>
            </Prose>
          ),
        },
        {
          id: "scale",
          title: "타이포그래피 스케일",
          description:
            "글 크기는 넷입니다. 밀도마다 값이 달라지고, 앱은 크기를 직접 적지 않습니다(컴포지션 린트 no-raw-font-size).",
          node: (
            <>
              <Ex>
                <Stack gap="item">
                  {TYPE_STEPS.map((s) => (
                    <span
                      key={s.size}
                      style={{
                        fontSize: `var(--kui-${s.size})`,
                        lineHeight: `var(--kui-${s.lh})`,
                      }}
                    >
                      {`${s.label} — 주문을 접수했습니다 Order 1,280`}
                    </span>
                  ))}
                </Stack>
              </Ex>
              <Table
                label="타이포그래피 스케일 값"
                head={[
                  "이름",
                  "토큰",
                  ...DENSITIES.map((d) => `${d.label} 크기 / 줄 높이`),
                ]}
                rows={TYPE_STEPS.map((s) => [
                  s.label,
                  <V key="v">{s.size}</V>,
                  ...DENSITIES.map(
                    (d) =>
                      `${tokenText("density", d.id, s.size)} / ${tokenText("density", d.id, s.lh)}`
                  ),
                ])}
              />
            </>
          ),
        },
        {
          id: "controls",
          title: "컨트롤 · 표 · 칩의 글",
          node: (
            <Table
              label="컨트롤 글 크기"
              head={["쓰는 곳", "토큰", ...DENSITIES.map((d) => d.label)]}
              rows={(
                [
                  ["버튼", "c-fs"],
                  ["입력 칸", "i-fs"],
                  ["표 행", "row-fs"],
                  ["칩 · 배지", "ch-fs"],
                ] as const
              ).map(([use, t]) => [use, <V key="v">{t}</V>, ...byDensity(t)])}
            />
          ),
        },
        {
          id: "display",
          title: "디스플레이 스케일",
          description: DISPLAY_NOTE,
          node: (
            <>
              <Ex note='큰 제목 — PageHead size="display"'>
                <PageHead title="주문 관리" size="display" level={3} />
              </Ex>
              <Table
                label="디스플레이 스케일 값"
                head={["단계", "쓰는 곳", "크기", "줄 높이", "자간"]}
                rows={DISPLAY_STEPS.map((s) => [
                  <V key="v">{`display-${s.step}`}</V>,
                  s.label,
                  tokenText("display", `display-${s.step}`),
                  tokenText("display", `display-${s.step}-lh`),
                  tokenText("display", `display-${s.step}-ls`),
                ])}
              />
            </>
          ),
        },
        {
          id: "weight",
          title: "굵기",
          node: (
            <Table
              label="글 굵기"
              head={["토큰", "값", "보기"]}
              rows={(
                ["weight-title", "weight-strong", "weight-control"] as const
              ).map((t) => [
                <V key="v">{t}</V>,
                tokenText("fixed", t),
                <span key="s" style={{ fontWeight: `var(--kui-${t})` }}>
                  주문을 접수했습니다
                </span>,
              ])}
            />
          ),
        },
      ],
      "글꼴 하나, 크기 넷, 굵기 셋입니다. 크기는 밀도를 따라 함께 움직입니다."
    ),
  spacing: () =>
    compose(
      [
        {
          id: "steps",
          title: "간격 단계",
          description:
            "밀도와 상관없는 고정 아홉 단계입니다. 컴포넌트 CSS 안의 간격은 이 단계로 씁니다.",
          node: (
            <table className="sc-space" aria-label="간격 단계">
              <thead>
                <tr>
                  <th scope="col">토큰</th>
                  <th scope="col">값</th>
                  <th scope="col">크기</th>
                </tr>
              </thead>
              <tbody>
                {tokenNames("space").map((n) => (
                  <tr key={n}>
                    <th scope="row">
                      <code>{`--kui-${n}`}</code>
                    </th>
                    <td>{tokenText("space", n)}</td>
                    <td>
                      <span
                        className="sc-space-bar"
                        style={{ width: `var(--kui-${n})` }}
                        aria-hidden="true"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ),
        },
        {
          id: "gap",
          title: "앱이 쓰는 간격 — gap 다섯",
          description:
            "앱은 숫자를 적지 않고 배치 컴포넌트(Stack · Row · Columns)의 gap 이름 다섯 가운데 하나를 고릅니다. 값은 밀도를 따릅니다.",
          node: (
            <>
              <Ex>
                <Stack gap="card">
                  {GAPS.map((g) => (
                    <Row key={g} gap="item" align="center">
                      <span className="sc-gap-name">
                        <code>{`gap="${g}"`}</code>
                      </span>
                      <Row gap={g}>
                        <span className="sc-box" />
                        <span className="sc-box" />
                        <span className="sc-box" />
                      </Row>
                    </Row>
                  ))}
                </Stack>
              </Ex>
              <Prose>
                <p>
                  쓰는 규칙은{" "}
                  <TextLink href="/patterns">패턴 › 간격은 부모가 쥠</TextLink>
                  에 있습니다.
                </p>
              </Prose>
            </>
          ),
        },
        {
          id: "density",
          title: "밀도를 따르는 간격",
          node: (
            <Table
              label="밀도를 따르는 간격"
              head={["토큰", "쓰는 곳", ...DENSITIES.map((d) => d.label)]}
              rows={(["k", "sec", "card-p", "gut", "dlg"] as const).map((t) => [
                <V key="v">{t}</V>,
                LABEL[t] ?? "—",
                ...byDensity(t),
              ])}
            />
          ),
        },
        {
          id: "widths",
          title: "고정 너비",
          description:
            "페이지 · 글 · 폼의 최대 너비입니다. 템플릿과 컴포넌트가 씁니다.",
          node: (
            <Table
              label="고정 너비"
              head={["토큰", "값"]}
              rows={tokenNames("fixed")
                .filter((n) => /-max$|-w$/.test(n))
                .map((n) => [<V key="v">{n}</V>, tokenText("fixed", n)])}
            />
          ),
        },
      ],
      "간격은 아홉 단계와 gap 이름 다섯으로 닫혀 있습니다. 앱은 margin이나 숫자를 쓰지 않습니다."
    ),
  radius: () =>
    compose(
      [
        {
          id: "compare",
          title: "기본과 한 단계 둥글게",
          description:
            "앱은 <html data-radius>나 Scope의 radius로 둘 가운데 하나를 고릅니다. 값은 밀도를 따릅니다.",
          node: (
            <AxisLive
              axis="radius"
              values={[
                { id: "base", label: 'radius="base" · 기본' },
                { id: "up", label: 'radius="up" · 한 단계 둥글게' },
              ]}
            />
          ),
        },
        ...(["base", "up"] as const).map((r) => ({
          id: `values-${r}`,
          title: r === "base" ? "base 값" : "up 값",
          node: (
            <Table
              label={`radius ${r} 값`}
              head={["쓰는 곳", "토큰", ...DENSITIES.map((d) => d.label)]}
              rows={RADIUS_ROWS.map((row) => [
                row.label,
                <V key="v">{row.token}</V>,
                ...DENSITIES.map((d) =>
                  tokenText("radius", r, d.id, row.token)
                ),
              ])}
            />
          ),
        })),
      ],
      "radius는 컴포넌트 종류마다 한 값이고, 세트는 둘입니다."
    ),
  density: () =>
    compose(
      [
        {
          id: "compare",
          title: "밀도 셋",
          description:
            "밀도 하나를 고르면 높이 · 글 크기 · 안쪽 여백 · 사이 간격이 함께 바뀝니다. 앱 전체는 <html data-density>, 한 영역은 Scope의 density입니다.",
          node: (
            <AxisLive
              axis="density"
              values={DENSITIES.map((d) => ({
                id: d.id,
                label: `${d.label} · ${d.id}`,
              }))}
            />
          ),
        },
        ...DENSITY_GROUPS.map((g, i) => ({
          id: `tokens-${i + 1}`,
          title: g.title,
          node: (
            <Table
              label={`${g.title} 밀도 토큰`}
              head={DENSITY_HEAD}
              rows={tokenNames("density", "regular")
                .filter(g.match)
                .map((n) => [
                  <span key="v">
                    <V>{n}</V>
                    {LABEL[n] ? ` ${LABEL[n]}` : ""}
                  </span>,
                  ...byDensity(n),
                ])}
            />
          ),
        })),
      ],
      "화면이 고르는 것은 밀도 하나입니다. 컴포넌트의 높이 · 여백 · 글 크기를 화면에서 따로 바꾸지 않습니다."
    ),
  motion: () =>
    compose(
      [
        {
          id: "duration",
          title: "시간",
          description:
            "시간은 여섯 단계입니다. 「재생」을 누르면 줄마다 그 시간으로 움직입니다.",
          node: (
            <MotionDemo
              label="모션 시간 토큰"
              rows={MOTION_ROWS.map((r) => ({
                token: r.token,
                value: tokenText("motion", r.token),
                use: r.label,
                duration: r.token,
                ease: "ease-out",
              }))}
            />
          ),
        },
        {
          id: "easing",
          title: "Easing",
          description: "아래는 같은 시간(420ms)에 easing만 바꾼 것입니다.",
          node: (
            <MotionDemo
              label="모션 easing 토큰"
              rows={EASE_ROWS.map((r) => ({
                token: r.token,
                value: tokenText("motion", r.token),
                use: r.label,
                duration: "motion-slow-02",
                ease: r.token,
              }))}
            />
          ),
        },
        {
          id: "reduced",
          title: "동작 줄이기",
          node: (
            <Prose>
              <p>
                기기에서 동작 줄이기(<Code>prefers-reduced-motion</Code>)를 켜면
                컴포넌트의 옮겨 가는 움직임이 꺼집니다. 컴포넌트마다 이 설정에서
                테스트합니다(
                <TextLink href="/guidelines">접근성</TextLink>).
              </p>
            </Prose>
          ),
        },
      ],
      "움직임은 시간 여섯과 easing 넷으로 닫혀 있습니다."
    ),
}
