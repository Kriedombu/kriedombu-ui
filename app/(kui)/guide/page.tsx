import type { Metadata } from "next"

import {
  AnchorNav,
  BulletList,
  Button,
  CodeBlock,
  Field,
  FormSection,
  NumberList,
  Panel,
  DetailList,
  Scope,
  SegmentedControl,
  Split,
  StatusBadge,
  Tag,
  TextLink,
  type Density,
} from "kriedombu-ui"
import tokens from "kriedombu-ui/tokens.json"

import { SCREENS } from "../../(sample)/_sample/registry"
import { LAYERS } from "../parts/layers"
import { SrGap } from "../parts/_demos/_sr-gap"
import { PARTS } from "../parts/registry"
import {
  CRITERIA_REFS,
  DENSITY_NAMES,
  DISPLAY_NOTE,
  DISPLAY_STEPS,
  DENSITY_ROWS,
  DEPRECATE,
  EASE_ROWS,
  INSTALL,
  LAYER_SAMPLES,
  LAYOUT_RULES,
  MOTION_ROWS,
  NEW_PART,
  PALETTE_NEW_BRAND,
  PALETTE_NEW_ROLE,
  PALETTE_RULES,
  PART_PICK,
  PART_QUESTIONS,
  PART_SOURCES,
  PRINCIPLES,
  RADIUS_ROWS,
  ROLE_GROUPS,
  SECTIONS,
  TEMPLATE_PICK,
  TEMPLATE_PICK_NOTE,
  TYPE_STEPS,
  VERSION_RULES,
} from "./data"
import { ThemePreview } from "./theme-preview"

/**
 * 가이드(액션플랜-디자인시스템 D4) — 디자인 시스템을 한 페이지로 본다. 형태는 시안 13 B(Carbon 형태 — 사용자 D4-1 「B를 메인으로」):
 * 왼쪽 목차(78 세로 · Split filter 왼쪽 패널에 붙음 · 760 아래는 위 링크 줄) + 옅은 강조 헤더 + 섹션 카드. 「누가 무엇을 보면 되나」는 제거(D4-1).
 * 포인트 색 녹색 = 웹 테마의 강조 역할(--accent · --link · --nav-active · --accent-soft — 대런 웹 강조가 녹색)
 * 값은 적지 않는다: 크기 · 간격 · radius · 모션은 tokens.json(DTCG — kriedombu-ui/tokens.json), 색은 그려진 테마(theme-preview.tsx),
 * 컴포넌트 수 · 단계는 두 레지스트리(컴포넌트 목록 · 샘플 화면 레지스트리)에서 읽는다. 글 · 순서는 ./data.ts. 테스트 tests/parts/guide.mjs · 정적 검사 check:usage
 */
export const metadata: Metadata = { title: "가이드" }

type Dim = { $value: { value: number; unit: string } }
type Leaf = { $type: string; $value: unknown }
const T = tokens as unknown as {
  density: Record<string, Record<string, Dim>>
  radius: Record<string, Record<string, Record<string, Dim>>>
  space: Record<string, Dim>
  display: Record<string, Dim>
  motion: Record<string, Leaf>
}
const px = (d: Dim | undefined) =>
  d ? `${d.$value.value}${d.$value.unit === "px" ? "" : d.$value.unit}` : "—"
const durationMs = (name: string) =>
  (T.motion[name]?.$value as { value: number } | undefined)?.value ?? 0
const bezier = (name: string) =>
  (T.motion[name]?.$value as readonly number[] | undefined) ?? [0, 0, 1, 1]
const maxMs = Math.max(...MOTION_ROWS.map((r) => durationMs(r.token)))

const H2 = "m-0 text-[length:var(--kui-t)] leading-[var(--kui-t-lh)] font-bold"
const H3 =
  "m-0 text-[length:var(--kui-s)] leading-[var(--kui-s-lh)] font-semibold"
const TABLE =
  "w-full border-collapse text-sm [&_td]:border-t [&_td]:border-[var(--separator)] [&_td]:py-1 [&_td]:pe-2 [&_th]:pe-2 [&_th]:pb-1 [&_th]:text-start [&_th]:font-semibold"

const titleOf = (id: string) => SECTIONS.find((s) => s.id === id)!.title

/** 목차 — 섹션 제목으로 간다(78이 제목에 포커스를 옮김) */
const TOC = SECTIONS.map((s) => ({ id: `${s.id}-h`, label: s.title }))
const TOC_LABEL = "가이드 목차"

function Section({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      data-guide={id}
      className="grid min-w-0 gap-4 rounded-[var(--kui-card-r)] border border-[var(--border)] bg-[var(--surface)] p-[var(--kui-space-4)] @min-[760px]/kui:px-[var(--kui-space-6)] @min-[760px]/kui:py-[var(--kui-space-5)]"
    >
      <h2 id={`${id}-h`} className={H2}>
        {titleOf(id)}
      </h2>
      {children}
    </section>
  )
}

/** 곡선 그림 — 값은 토큰의 네 수(0-1 상자) */
function Curve({ token }: { token: string }) {
  const [x1, y1, x2, y2] = bezier(token)
  const s = (x: number, y: number) => `${x * 48 + 4} ${52 - y * 48}`
  return (
    <svg
      viewBox="0 0 56 56"
      width="56"
      height="56"
      aria-hidden
      className="shrink-0 rounded-[var(--kui-ch-r)] bg-[var(--surface-secondary)]"
    >
      <path
        d={`M ${s(0, 0)} C ${s(x1, y1)} ${s(x2, y2)} ${s(1, 1)}`}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth="2"
      />
    </svg>
  )
}

export default function GuidePage() {
  const rows = [
    ...PARTS.map((p) => ({
      slug: p.slug,
      layer: p.layer as string,
      href: `/parts/${p.slug}`,
      label: `${p.no} ${p.name}`,
    })),
    ...SCREENS.map((s) => ({
      slug: s.slug,
      layer: s.layer as string,
      href: s.path,
      label: `${s.no} ${s.title}`,
    })),
  ]
  return (
    <Split layout="filter" data-testid="guide-layout">
      <div className="sticky top-[var(--kui-space-5)]">
        <AnchorNav
          data-testid="toc"
          orientation="vertical"
          label={TOC_LABEL}
          items={TOC}
        />
      </div>
      <div className="grid min-w-0 gap-5">
        {/* 좁으면(Split filter 왼쪽 패널이 숨는 760 아래) 목차가 위의 링크 줄로 */}
        <div data-testid="toc-narrow" className="@min-[760px]/kui:hidden">
          <AnchorNav label={TOC_LABEL} items={TOC} />
        </div>
        <div
          data-testid="guide-hero"
          className="grid gap-3 rounded-[var(--kui-card-r)] bg-[var(--accent-soft)] p-[var(--kui-space-5)] @min-[760px]/kui:px-[var(--kui-space-6)] @min-[760px]/kui:py-[var(--kui-space-7)]"
        >
          <p className="m-0 text-[length:var(--kui-x)] leading-[var(--kui-x-lh)] text-[var(--accent-soft-foreground)]">
            kriedombu-ui
          </p>
          <h1
            data-density="roomy"
            className="m-0 text-[length:var(--kui-t)] leading-[var(--kui-t-lh)] font-bold"
          >
            디자인 시스템 가이드
          </h1>
          <p className="m-0 text-[length:var(--kui-s)] leading-[var(--kui-s-lh)] text-[var(--muted)]">
            kriedombu-ui — 웹과 어드민이 같이 쓰는 컴포넌트 · 토큰 · 테마
            패키지입니다.{" "}
            <TextLink href="/" tone="inherit" data-testid="index-link">
              컴포넌트 목록
            </TextLink>
            에서 컴포넌트를 하나씩 봅니다.
          </p>
        </div>

        <Section id="what">
          <p className="m-0">
            화면을 만드는 데 쓰는 컴포넌트와, 컴포넌트가 따르는 값(토큰) ·
            색(테마) · 규칙을 한 곳에 모은 패키지입니다. 웹 · 어드민 · 앞으로의
            앱이 같은 값을 읽어 같은 모양이 됩니다.
          </p>
          <ol className="m-0 grid list-none gap-3 p-0" data-testid="principles">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="grid gap-1">
                <h3 className={H3}>
                  원칙 {i + 1}. {p.title}
                </h3>
                <p className="m-0 text-sm">{p.text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="tokens">
          <p className="m-0 text-sm">
            {"토큰은 컴포넌트가 쓰는 이름 붙은 값입니다(DTCG 형식 · "}
            <code>kriedombu-ui/tokens.json</code>). 아래 수는 그 파일에서 읽은
            값이고 단위는 px입니다.
          </p>

          <h3 className={H3}>색 역할</h3>
          <p className="m-0 text-sm">
            색은 값이 아니라 역할 이름(<code>var(--accent)</code> 형식)으로만
            씁니다. 값은 테마가 정하고, 3절에서 바꿔 봅니다.
          </p>
          <ul
            className="m-0 grid list-none gap-1 p-0 text-sm"
            data-testid="role-groups"
          >
            {ROLE_GROUPS.map((g) => (
              <li key={g.title}>
                <strong className="font-semibold">{g.title}</strong>
                {` — ${g.note}: `}
                <span className="[overflow-wrap:anywhere]">
                  {g.roles.join(" · ")}
                </span>
              </li>
            ))}
          </ul>

          <h3 className={H3}>타이포그래피 스케일</h3>
          <table className={TABLE} data-testid="type-steps">
            <thead>
              <tr>
                <th scope="col">단계</th>
                <th scope="col">
                  크기/줄 높이(밀도 compact · regular · roomy)
                </th>
              </tr>
            </thead>
            <tbody>
              {TYPE_STEPS.map((t) => (
                <tr key={t.size} data-token={t.size}>
                  <td>
                    <span
                      style={{
                        fontSize: `var(--kui-${t.size})`,
                        lineHeight: `var(--kui-${t.lh})`,
                      }}
                    >
                      {t.label}
                    </span>
                  </td>
                  <td className="tabular-nums">
                    {DENSITY_NAMES.map(
                      (d) =>
                        `${px(T.density[d.id]?.[t.size])}/${px(T.density[d.id]?.[t.lh])}`
                    ).join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 className={H3}>디스플레이 스케일</h3>
          <p className="m-0 text-sm">{DISPLAY_NOTE}</p>
          <ul
            className="m-0 grid list-none gap-1 p-0 text-sm"
            data-testid="display-steps"
          >
            {DISPLAY_STEPS.map((d) => (
              <li
                key={d.step}
                data-token={`display-${d.step}`}
                className="tabular-nums"
              >
                {`${d.step} · ${px(T.display[`display-${d.step}`])}/${px(T.display[`display-${d.step}-lh`])} · 자간 ${px(T.display[`display-${d.step}-ls`])} — ${d.label}`}
              </li>
            ))}
          </ul>

          <h3 className={H3}>간격</h3>
          <ul
            className="m-0 grid list-none gap-1 p-0 text-sm"
            data-testid="space"
          >
            {Object.entries(T.space).map(([name, d]) => (
              <li
                key={name}
                data-token={name}
                className="flex items-center gap-3"
              >
                <span className="w-24 shrink-0 tabular-nums">
                  {name} · {px(d)}
                </span>
                <span
                  aria-hidden
                  className="h-3 rounded-sm bg-[var(--muted)]"
                  style={{ width: `var(--kui-${name})` }}
                />
              </li>
            ))}
          </ul>

          <h3 className={H3}>radius</h3>
          <table className={TABLE} data-testid="radius">
            <thead>
              <tr>
                <th scope="col">자리</th>
                <th scope="col">base(어드민)</th>
                <th scope="col">up(웹)</th>
              </tr>
            </thead>
            <tbody>
              {RADIUS_ROWS.map((r) => (
                <tr key={r.token} data-token={r.token}>
                  <td>{r.label}</td>
                  {["base", "up"].map((k) => (
                    <td key={k} className="tabular-nums">
                      {DENSITY_NAMES.map((d) =>
                        px(T.radius[k]?.[d.id]?.[r.token])
                      ).join(" · ")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <h3 className={H3}>밀도 셋</h3>
          <p className="m-0 text-sm">
            앱이 기본 밀도 하나를 정하고(기본 compact), 화면이나 영역이 Scope로
            감싸서 바꿀 수 있습니다(6절 10 — 거기서 연 다이얼로그 · 목록 ·
            토스트도 물려받습니다). 휴대폰에서 자동으로 커지지 않습니다.
          </p>
          <table className={TABLE} data-testid="density">
            <thead>
              <tr>
                <th scope="col">자리</th>
                {DENSITY_NAMES.map((d) => (
                  <th key={d.id} scope="col">
                    {d.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DENSITY_ROWS.map((r) => (
                <tr key={r.token} data-token={r.token}>
                  <td>{r.label}</td>
                  {DENSITY_NAMES.map((d) => (
                    <td key={d.id} className="tabular-nums">
                      {px(T.density[d.id]?.[r.token])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid gap-3" data-testid="density-live">
            {DENSITY_NAMES.map((d) => (
              <Scope key={d.id} density={d.id as Density}>
                <div
                  className="flex flex-wrap items-center gap-3"
                  data-density-sample={d.id}
                >
                  <Tag>{d.label}</Tag>
                  <Button variant="outline">
                    버튼 {px(T.density[d.id]?.["c-h"])}
                  </Button>
                </div>
              </Scope>
            ))}
          </div>

          <h3 className={H3}>모션</h3>
          <p className="m-0 text-sm">
            모션은 시간 여섯 · easing 넷만 씁니다. 기기의 「동작 줄이기」를 켜면
            모두 멈춥니다.
          </p>
          <ul
            className="m-0 grid list-none gap-1 p-0 text-sm"
            data-testid="motion"
          >
            {MOTION_ROWS.map((r) => (
              <li
                key={r.token}
                data-token={r.token}
                className="flex items-center gap-3"
              >
                <span className="w-44 shrink-0 [overflow-wrap:anywhere]">
                  {r.token} · {durationMs(r.token)}ms
                </span>
                <span
                  aria-hidden
                  className="h-3 rounded-sm bg-[var(--muted)]"
                  style={{ width: `${(durationMs(r.token) / maxMs) * 40}%` }}
                />
                <SrGap />
                <span className="text-[var(--muted)]">{r.label}</span>
              </li>
            ))}
          </ul>
          <ul
            className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3 p-0 text-sm"
            data-testid="ease"
          >
            {EASE_ROWS.map((r) => (
              <li
                key={r.token}
                data-token={r.token}
                className="flex items-center gap-2"
              >
                <Curve token={r.token} />
                <span className="grid">
                  <span>{r.token}</span>
                  <SrGap />
                  <span className="text-[var(--muted)]">{r.label}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="theme">
          <p className="m-0 text-sm">
            프리셋 테마 둘(웹 · 어드민)과 라이트 · 다크를 바꿔 봅니다. 아래 값은
            그려진 칸에서 읽은 색입니다. 다른 앱은 시드 색 하나로 라이트 · 다크
            한 세트를 만듭니다(6절 · 정한 기준과 넓히는 법은 7절).
          </p>
          <ThemePreview groups={ROLE_GROUPS} />
        </Section>

        <Section id="layers">
          <p className="m-0 text-sm">
            컴포넌트는 Atomic Design 다섯 단계로 묶습니다. 수는 컴포넌트 목록의
            행 수입니다(한 페이지에 컴포넌트가 여럿이면 한 행).
          </p>
          <div className="grid gap-4">
            {LAYERS.map((l) => {
              const mine = rows.filter((r) => r.layer === l.name)
              return (
                <Panel
                  key={l.name}
                  title={`${l.name} (${l.en})`}
                  headingLevel={3}
                  description={l.meaning}
                  data-layer={l.name}
                >
                  <p className="m-0 text-sm" data-testid="layer-count">
                    {mine.length}개
                  </p>
                  <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm">
                    {(LAYER_SAMPLES[l.name] ?? []).map((slug) => {
                      const r = rows.find((x) => x.slug === slug)
                      return r ? (
                        <li key={slug} data-sample={slug}>
                          <TextLink href={r.href}>{r.label}</TextLink>
                        </li>
                      ) : null
                    })}
                  </ul>
                  {l.name === "원자" && (
                    <div
                      className="flex flex-wrap items-center gap-3"
                      data-testid="live-atoms"
                    >
                      <Button>저장</Button>
                      <StatusBadge tone="info">배송 중</StatusBadge>
                      <Tag>정기 주문</Tag>
                    </div>
                  )}
                  {l.name === "분자" && (
                    <div className="grid gap-3" data-testid="live-molecules">
                      <Field
                        label="상호"
                        name="guide-sample-company"
                        width="half"
                      />
                      <SegmentedControl
                        label="기간"
                        name="guide-sample-period"
                        options={[
                          { value: "w", label: "1주" },
                          { value: "m", label: "1개월" },
                        ]}
                        defaultValue="w"
                      />
                    </div>
                  )}
                  {l.name === "유기체" && (
                    <div data-testid="live-organisms">
                      <DetailList
                        items={[
                          { label: "거래처", value: "나란상사" },
                          { label: "담당자", value: "김하나" },
                        ]}
                      />
                    </div>
                  )}
                </Panel>
              )
            })}
          </div>
          <p className="m-0 text-sm">
            <TextLink href="/">컴포넌트 목록에서 모두 보기</TextLink>
          </p>
        </Section>

        <Section id="layout">
          <ul
            className="m-0 grid list-none gap-3 p-0"
            data-testid="layout-rules"
          >
            {LAYOUT_RULES.map((r) => (
              <li key={r.title} className="grid gap-1">
                <h3 className={H3}>{r.title}</h3>
                <p className="m-0 text-sm">{r.text}</p>
              </li>
            ))}
          </ul>
          <div data-testid="widths">
            <FormSection title="필드 너비 데모" headingLevel={3}>
              <Field label="1/1 full" name="guide-w-full" />
              <Field label="1/2 half" name="guide-w-half-1" width="half" />
              <Field label="1/2 half" name="guide-w-half-2" width="half" />
              <Field label="1/4 quarter" name="guide-w-q-1" width="quarter" />
              <Field label="1/4 quarter" name="guide-w-q-2" width="quarter" />
              <Field label="1/4 quarter" name="guide-w-q-3" width="quarter" />
              <Field label="1/4 quarter" name="guide-w-q-4" width="quarter" />
            </FormSection>
          </div>
          <div className="grid gap-3" data-testid="template-pick">
            <h3 className={H3}>템플릿 선택</h3>
            <p className="m-0 text-sm">{TEMPLATE_PICK_NOTE}</p>
            <ul className="m-0 grid list-none gap-3 p-0">
              {TEMPLATE_PICK.map((r) => (
                <li key={r.name} className="grid gap-1" data-template={r.name}>
                  <p className="m-0 text-sm">
                    <code>{r.name}</code> · {r.kind} 템플릿 — {r.when}
                  </p>
                  <p className="m-0 text-sm">쓰지 않을 때: {r.not}</p>
                  <p className="m-0 text-sm">
                    예제 페이지:{" "}
                    <TextLink href={r.example}>{r.example}</TextLink>
                    {" · 파일 "}
                    <code>{`kriedombu-ui/${r.file}`}</code>
                  </p>
                  <p className="m-0 text-sm">
                    {"샘플 화면: "}
                    {r.samples.map((p, i) => (
                      <span key={p}>
                        {i ? " · " : null}
                        <TextLink href={p}>{p}</TextLink>
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="use">
          <p className="m-0 text-sm">
            컴포넌트는 <code>kriedombu-ui</code>
            {", Next에 기대는 것은 "}
            <code>kriedombu-ui/next</code>
            {
              ", 앱 일(목록 쿼리 · 저장 폼 · 멱등성 키 · 뒤로 · 앞으로 때 새로고침)은 앱 공용 "
            }
            <code>kriedombu-ui/app</code> · <code>kriedombu-ui/app/next</code>
            에서 import합니다. 컴포넌트마다의 사용법은 각 컴포넌트 페이지 헤더에
            있습니다.
          </p>
          {INSTALL.map((c) => (
            <div key={c.id} className="grid gap-2" data-install={c.id}>
              <h3 className={H3}>{c.title}</h3>
              {c.note && <p className="m-0 text-sm">{c.note}</p>}
              <CodeBlock lang={c.lang}>{c.code}</CodeBlock>
            </div>
          ))}
        </Section>

        <Section id="criteria">
          <p className="m-0 text-sm">
            컴포넌트와 팔레트를 무엇에 기대어 정했는지, 모자랄 때 어떤 순서로
            넓히는지입니다. 정할 때마다 같은 순서를 밟아 근거 없는 값이 들어오지
            않게 합니다.
          </p>

          <h3 className={H3}>컴포넌트 — 어디서 가져왔나</h3>
          <table className={TABLE} data-testid="part-sources">
            <thead>
              <tr>
                <th scope="col">무엇</th>
                <th scope="col">따른 곳</th>
                <th scope="col">설명</th>
              </tr>
            </thead>
            <tbody>
              {PART_SOURCES.map((r) => (
                <tr key={r.what}>
                  <td>{r.what}</td>
                  <td className="font-semibold">{r.from}</td>
                  <td>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 className={H3}>컴포넌트를 고른 기준</h3>
          <div data-testid="part-pick">
            <BulletList items={PART_PICK} />
          </div>

          <h3 className={H3}>새 컴포넌트가 필요할 때 — 묻는 순서</h3>
          <div data-testid="part-questions">
            <NumberList items={PART_QUESTIONS} />
          </div>
          <p className="m-0 text-sm">
            어디서 먼저 만드는지(디자인 시스템 먼저 · 급하면 프로젝트에서 만들고
            역반영)는{" "}
            <TextLink href="#new-part-h">{titleOf("new-part")}</TextLink>에
            있습니다.
          </p>

          <h3 className={H3}>팔레트 — 시드 색에서 역할 색을 생성하는 규칙</h3>
          <div data-testid="palette-rules">
            <BulletList items={PALETTE_RULES} mark="none" />
          </div>
          <p className="m-0 text-sm">
            테마는 넷입니다 — 프리셋 테마 대런 웹 · 대런 어드민 × 라이트 · 다크(
            <TextLink href="#theme-h">{titleOf("theme")}</TextLink>
            에서 바꿔 봄). 다른 앱은 시드 색 하나로 생성한 테마를 씁니다.
          </p>

          <h3 className={H3}>팔레트 넓히기 — 새 브랜드 색</h3>
          <div className="grid gap-2" data-testid="palette-new-brand">
            <NumberList items={PALETTE_NEW_BRAND.steps} />
            <CodeBlock lang={PALETTE_NEW_BRAND.lang}>
              {PALETTE_NEW_BRAND.code}
            </CodeBlock>
          </div>

          <h3 className={H3}>팔레트 넓히기 — 새 역할 색</h3>
          <div className="grid gap-2" data-testid="palette-new-role">
            <p className="m-0 text-sm">{PALETTE_NEW_ROLE.when}</p>
            <NumberList items={PALETTE_NEW_ROLE.steps} />
          </div>

          <p
            className="m-0 text-[length:var(--kui-x)] leading-[var(--kui-x-lh)] [overflow-wrap:anywhere] text-[var(--muted)]"
            data-testid="criteria-refs"
          >
            {"근거 줄: "}
            {CRITERIA_REFS.map((r, i) => (
              <span
                key={`${r.file}:${r.line}`}
                data-ref={`${r.file}:${r.line}`}
              >
                {i > 0 && " · "}
                <code>
                  {r.file}:{r.line}
                </code>
              </span>
            ))}
          </p>
        </Section>

        <Section id="new-part">
          <NumberList items={NEW_PART} />
        </Section>

        <Section id="version">
          <p className="m-0 text-sm">
            버전 번호는 메이저.마이너.패치 세 자리입니다(Semantic Versioning).
            어느 자리를 올리는지는 바꾼 것으로 정합니다.
          </p>
          <table className={TABLE} data-testid="version-rules">
            <thead>
              <tr>
                <th scope="col">자리</th>
                <th scope="col">올리는 때</th>
              </tr>
            </thead>
            <tbody>
              {VERSION_RULES.map((v) => (
                <tr key={v.part}>
                  <td>{v.part}</td>
                  <td>{v.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 className={H3}>제거할 때는 두 단계</h3>
          <BulletList items={DEPRECATE} mark="none" />
        </Section>
      </div>
    </Split>
  )
}
