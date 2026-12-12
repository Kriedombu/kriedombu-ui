// 컴포넌트 페이지 헤더의 「사용법」 블록(액션플랜-디자인시스템 D4) — 데이터는 ../usage.ts(그룹마다 _usage/<묶음>.ts) · 단계는 레지스트리 행의 layer
// 코드는 121 CodeBlock(왼쪽 위 언어 · 오른쪽 위 복사 — D4 사용자 말 2026-12-01). 블록 안에 눌리는 것 · 포커스 가는 것은 그 복사 버튼 하나뿐.
// 컴포넌트 테스트는 캔버스 보기(x-kui-view: canvas — 블록 없음)에서 돌아 이 버튼이 컴포넌트 테스트의 Tab 차례 · 클릭에 끼지 않는다
import { CodeBlock } from "kriedombu-ui"

import { usageLang, type Usage } from "../usage"

export function UsageBlock({ layer, usage }: { layer: string; usage: Usage }) {
  return (
    <section
      data-testid="usage"
      aria-labelledby="usage-h"
      className="mt-3 grid min-w-0 gap-2 rounded-[var(--kui-card-r)] border border-[var(--border)] p-3 text-sm"
    >
      <h2 id="usage-h" className="m-0 text-sm font-semibold">
        사용법
      </h2>
      <dl className="m-0 grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-x-3">
        <dt className="text-[var(--muted)]">단계</dt>
        <dd className="m-0" data-usage="layer">
          {layer}
        </dd>
        <dt className="text-[var(--muted)]">사용할 때</dt>
        <dd className="m-0 [overflow-wrap:anywhere]" data-usage="when">
          {usage.when}
        </dd>
        <dt className="text-[var(--muted)]">사용하지 않을 때</dt>
        <dd className="m-0 [overflow-wrap:anywhere]" data-usage="avoid">
          {usage.avoid}
        </dd>
        <dt className="text-[var(--muted)]">주요 props</dt>
        <dd className="m-0" data-usage="props">
          {usage.props.length > 0 && (
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {usage.props.map((p) => (
                <li
                  key={`${p.of}.${p.name}`}
                  data-prop={`${p.of}.${p.name}`}
                  className="[overflow-wrap:anywhere]"
                >
                  <span className="font-mono">
                    {p.of === "토큰" ? p.name : `${p.of} ${p.name}`}
                  </span>
                  {` — ${p.note}`}
                </li>
              ))}
            </ul>
          )}
          {usage.propsNote && (
            <p className="m-0 text-[var(--muted)]" data-usage="props-note">
              {usage.propsNote}
            </p>
          )}
        </dd>
      </dl>
      <CodeBlock data-usage="code" lang={usageLang(usage)}>
        {usage.code}
      </CodeBlock>
    </section>
  )
}
