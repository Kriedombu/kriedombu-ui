import Link from "next/link"

import { StatusBadge, Tag, type StatusTone } from "kriedombu-ui"

import judgedData from "../../docs/W2-컴포넌트판정.json"
import { REVIEW_MODE } from "../_review/mode"
import { SCREENS } from "../(sample)/_sample/registry"
import { LAYERS } from "./parts/layers"
import { SrGap } from "./parts/_demos/_sr-gap"
import { PARTS } from "./parts/registry"

/**
 * 컴포넌트 목록 — Atomic Design 단계(./parts/layers.ts) 순서로 묶는다. 행은 두 레지스트리(컴포넌트 목록 · 샘플 화면 레지스트리)에서 저절로 늘고, 단계는 레지스트리 행의 layer.
 * W2 판정(D2)은 docs/W2-컴포넌트판정.json(slug → 상태 · 날짜 · 말씀)에서 읽는다 — 줄이 없으면 「판정 안 됨」.
 * 판정(안내 · 남은 수 · 배지)은 검토 모드(개발 서버 · 검토 빌드)에서만 보인다 — 일반 빌드는 공개 미리보기(pnpm preview:share · 결정 202)라 컴포넌트 목록만.
 * 공통 테스트 · 굵은 글 · 카드 너비 · 강조색 검사가 이 페이지의 링크로 페이지를 모은다(컴포넌트 a[href^="/parts/"] · 화면 [data-screen]) — 페이지마다 링크 하나
 */
type Status = "좋음" | "다시" | "판정 안 됨"
type Judgement = { status: Status; date: string; ref: string; words: string }
const JUDGED: Record<string, Judgement | undefined> = judgedData as Record<
  string,
  Judgement
>
const TONE: Record<Status, StatusTone> = {
  좋음: "success",
  다시: "danger",
  "판정 안 됨": "neutral",
}

type Row = {
  slug: string
  href: string
  label: string
  group: string
  layer: string
  screen: boolean
  /** 앱 공용 진입점 */
  entry?: string
}
const ROWS: Row[] = [
  ...PARTS.map((p) => ({
    slug: p.slug,
    href: `/parts/${p.slug}`,
    label: `${p.no} ${p.name} — ${p.title}`,
    group: p.group,
    layer: p.layer,
    screen: false,
    entry: p.entry,
  })),
  ...SCREENS.map((s) => ({
    slug: s.slug,
    href: s.path,
    label: `${s.no} — ${s.title}`,
    group: s.group,
    layer: s.layer,
    screen: true,
  })),
]
const statusOf = (slug: string): Status => JUDGED[slug]?.status ?? "판정 안 됨"

export default function Page() {
  const open = ROWS.filter((r) => statusOf(r.slug) === "판정 안 됨").length
  return (
    <>
      <h1 className="text-xl font-bold">디자인 시스템 컴포넌트 목록</h1>
      {REVIEW_MODE && (
        <ol
          data-testid="how-to"
          className="mt-3 grid list-decimal gap-1 ps-6 text-sm"
        >
          <li>
            단계 순서(원자 → 분자 → 유기체 → 템플릿 → 페이지)로 컴포넌트를 열어
            봅니다.
          </li>
          <li>마음에 들면 이 대화에 「컴포넌트 이름 좋음」이라고 적습니다.</li>
          <li>
            고칠 것이 있으면 「컴포넌트 이름 다시 — 이유」이라고 적습니다.
          </li>
        </ol>
      )}
      <p data-testid="guide-link" className="mt-3 text-sm">
        처음이면{" "}
        <Link href="/guide" className="underline">
          디자인 시스템 가이드
        </Link>
        부터 봅니다(토큰 · 테마 · 단계 · 사용법 · 버전 올리기).
      </p>
      <p data-testid="total" className="mt-3 text-sm">
        모두 {ROWS.length}개{REVIEW_MODE && ` · 판정 안 됨 ${open}개`}
      </p>
      {LAYERS.map((l, i) => {
        const rows = ROWS.filter((r) => r.layer === l.name)
        const left = rows.filter((r) => statusOf(r.slug) === "판정 안 됨")
        return (
          <section
            key={l.name}
            data-layer={l.name}
            aria-labelledby={`layer-${i}`}
            className="demo-section"
          >
            <h2 id={`layer-${i}`}>
              {`${i + 1}. ${l.name} `}
              <span lang="en">({l.en})</span>
            </h2>
            <p data-testid="layer-meaning">{l.meaning}</p>
            <p data-testid="layer-count">
              {rows.length}개{REVIEW_MODE && ` · 판정 안 됨 ${left.length}개`}
            </p>
            <ul className="grid gap-2">
              {rows.map((r) => {
                const status = statusOf(r.slug)
                const j = JUDGED[r.slug]
                return (
                  <li
                    key={r.slug}
                    data-slug={r.slug}
                    className="flex flex-wrap items-center gap-x-2 gap-y-1"
                  >
                    <Link
                      href={r.href}
                      data-screen={r.screen ? r.slug : undefined}
                      className="[overflow-wrap:anywhere] underline"
                    >
                      {r.label}
                    </Link>
                    <SrGap />
                    {r.entry && (
                      <Tag data-entry={r.entry}>앱 공용 · {r.entry}</Tag>
                    )}
                    {REVIEW_MODE && (
                      <StatusBadge
                        tone={TONE[status]}
                        data-judgement={status}
                        icon={null}
                      >
                        {status}
                      </StatusBadge>
                    )}
                    {REVIEW_MODE && j ? (
                      <span className="text-sm text-[var(--muted)]">
                        {j.ref} · {j.date}
                      </span>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </>
  )
}
