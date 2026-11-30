// 부품 페이지 머리의 「쓰는 법」 블록(액션플랜-디자인시스템 D4) — 데이터는 ../usage.ts(묶음마다 _usage/<묶음>.ts) · 층은 대장 줄의 layer
// 부품 시험 · 검사가 부품을 찾는 자리(data-slot · 단추 · 링크)와 겹치지 않게 패키지 부품 없이 HTML만 쓰고, 눌리는 것 · 초점 가는 것을 두지 않는다
import type { Usage } from "../usage"

export function UsageBlock({ layer, usage }: { layer: string; usage: Usage }) {
  return (
    <section
      data-testid="usage"
      aria-labelledby="usage-h"
      className="mt-3 grid min-w-0 gap-2 rounded-[var(--kui-card-r)] border border-[var(--border)] p-3 text-sm"
    >
      <h2 id="usage-h" className="m-0 text-sm font-semibold">
        쓰는 법
      </h2>
      <dl className="m-0 grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-x-3">
        <dt className="text-[var(--muted)]">층</dt>
        <dd className="m-0" data-usage="layer">
          {layer}
        </dd>
        <dt className="text-[var(--muted)]">언제 쓰나</dt>
        <dd className="m-0 [overflow-wrap:anywhere]" data-usage="when">
          {usage.when}
        </dd>
        <dt className="text-[var(--muted)]">쓰지 말 것</dt>
        <dd className="m-0 [overflow-wrap:anywhere]" data-usage="avoid">
          {usage.avoid}
        </dd>
        <dt className="text-[var(--muted)]">주요 속성</dt>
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
                  </span>{" "}
                  — {p.note}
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
      <pre
        data-usage="code"
        className="m-0 rounded-[var(--kui-ch-r)] bg-[var(--surface-secondary)] p-2 font-mono text-[length:var(--kui-x)] leading-[var(--kui-x-lh)] [overflow-wrap:anywhere] whitespace-pre-wrap"
      >
        {usage.code}
      </pre>
    </section>
  )
}
