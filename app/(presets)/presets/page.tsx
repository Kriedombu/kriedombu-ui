// 프리셋 목록 — 대장(lib/presets/registry.json)의 프리셋마다 근거 · 변형 · 견본 화면 넷 (backlog 31 · B38)
// 고르는 법도 여기 적는다. 셸은 템플릿 화면과 같은 lib/site.ts의 preset으로 그린다
// 템플릿 전용(잎은 app/(presets)째 지운다 — 대장과 변형 컴포넌트는 남는다)
import { Fragment } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { PresetShell } from "@/components/presets/preset-shell"
import { Container } from "@/components/site/container"
import { type PresetPart, presetScreens, presets } from "@/lib/presets"
import { siteConfig } from "@/lib/site"

export const metadata: Metadata = { title: "프리셋" }

const PARTS: [PresetPart, string][] = [
  ["header", "머리글"],
  ["footer", "바닥글"],
  ["home", "① 메인"],
  ["list", "① 목록"],
  ["detail", "② 상세"],
  ["me", "③ 내 것"],
]

const SCREENS = [
  ["home", "메인"],
  ["list", "목록"],
  ["detail", "상세"],
  ["me", "내 것"],
] as const

export default function PresetsPage() {
  return (
    <PresetShell id={siteConfig.preset}>
      <Container className="flex flex-col gap-10 py-10 md:py-14">
        <header className="flex max-w-3xl flex-col gap-3">
          <h1 className="font-heading text-2xl font-bold md:text-3xl">
            프리셋
          </h1>
          <p className="text-muted">
            프리셋 하나는 테마(색 · 모서리 · 글꼴)와 머리글 · 바닥글 · 화면
            넷(메인 · 목록 · 상세 · 내 것)의 배치 변형을 묶은 것입니다. 부품은
            공통이고, 같은 견본 데이터를 프리셋마다 다른 배치로 그립니다.
          </p>
        </header>

        <section
          aria-labelledby="presets-how"
          className="flex max-w-3xl flex-col gap-3 rounded-(--card-radius) bg-surface-secondary p-5 md:p-6"
        >
          <h2 id="presets-how" className="text-lg font-bold">
            고르는 법
          </h2>
          <ol className="flex list-decimal flex-col gap-2 ps-5 text-sm leading-relaxed">
            <li>
              <code className="font-mono">lib/site.ts</code>의{" "}
              <code className="font-mono">preset</code> 한 줄을 대장의 id로
              바꿉니다(예:{" "}
              <code className="font-mono">preset: &quot;d-l1&quot;</code>
              ). 첫 화면 · 부품 견본 · 404의 테마 · 머리글 · 바닥글이 그
              프리셋으로 바뀝니다.
            </li>
            <li>
              화면 배치는 그 프리셋의 화면 변형(
              <code className="font-mono">components/presets</code>)을 잎
              화면에서 부르고, 자기 계약에서 같은 모델을 만들어 넘깁니다.
            </li>
            <li>
              쓰지 않는 프리셋의 테마 블록(
              <code className="font-mono">app/presets.css</code>)은 지워도
              됩니다. 대장 · 변형 컴포넌트는 잎에 남고, 이 목록과 견본 화면은
              지웁니다.
            </li>
          </ol>
        </section>

        <ul className="grid gap-6 lg:grid-cols-2">
          {presets.map((p) => {
            const screens = presetScreens(p)
            return (
              <li
                key={p.id}
                className="flex flex-col gap-4 rounded-(--card-radius) border border-separator p-5 md:p-6"
              >
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-muted">
                    <code className="font-mono">{p.id}</code>
                    {p.id === siteConfig.preset && " · 지금 고른 프리셋"}
                  </p>
                  <h2 className="font-heading text-xl font-bold">{p.name}</h2>
                  <p className="text-sm text-muted">{p.summary}</p>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  {p.basis.sian && (
                    <>
                      <dt className="text-muted">근거</dt>
                      <dd>
                        도서관 시안 {p.basis.sian} · {p.basis.gallery} ·{" "}
                        {p.basis.url ? (
                          <a
                            href={p.basis.url}
                            className="text-link underline underline-offset-4"
                          >
                            {p.basis.source}
                          </a>
                        ) : (
                          p.basis.source
                        )}
                      </dd>
                    </>
                  )}
                  {p.basis.judgment && (
                    <>
                      <dt className="text-muted">판정</dt>
                      <dd>{p.basis.judgment}</dd>
                    </>
                  )}
                  {p.basis.note && (
                    <>
                      <dt className="text-muted">근거</dt>
                      <dd>{p.basis.note}</dd>
                    </>
                  )}
                  {PARTS.map(([part, label]) => (
                    <Fragment key={part}>
                      <dt className="text-muted">{label}</dt>
                      <dd>
                        {p.screens && part !== "header" && part !== "footer" ? (
                          "템플릿 화면(/ · /sample)"
                        ) : (
                          <code className="font-mono">{p.variants[part]}</code>
                        )}
                      </dd>
                    </Fragment>
                  ))}
                </dl>
                <nav aria-label={`${p.name} 견본 화면`}>
                  <ul className="flex flex-wrap gap-2">
                    {SCREENS.map(([key, label]) => (
                      <li key={key}>
                        <Link
                          href={screens[key]}
                          className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-medium hover:bg-default"
                        >
                          {label}
                          <span className="sr-only"> — {p.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </li>
            )
          })}
        </ul>
      </Container>
    </PresetShell>
  )
}
