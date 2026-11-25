// W-L3 ② 상세 — 변형 이름 「w-l3」(배치만 — 글꼴 · 요소는 D 계열)
// 근거: 도서관 잎 W-L3 책 상세(826 Digital · app/s/w-l3/books/[isbn]/page.tsx) — 색 띠 머리(작은 칩 넷 → 큰 제목 → 한 줄)
//   → 본문: 첫 문장(2/3) + 오른쪽 작은 단추 셋(명령으로 · 단위로 · 목록으로) → 가는 줄 → 기본 정보 · 단위 · 명령 칸 → 같은 묶음 카드
// 바꾼 것(사용자 판정 「글꼴 · 요소 불만」): 진한 노랑 띠 → 옅은 띠(--band) · 표시용 글꼴 첫 문장 → 본문 글꼴 ·
//   굵은 검정 테두리 알약 + 딱딱한 아래 그림자 단추 → 평범한 테두리 단추 · 검정 테두리 상자 → 흰 카드
// 명령 칸(model.command)은 쓰는 쪽이 공용 명령 패널로 만들어 넘긴다
import { Fragment } from "react"
import Link from "next/link"
import { Chip, buttonVariants } from "@heroui/react"
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  CircleCheckIcon,
  HashIcon,
  LayersIcon,
  ListIcon,
  TagIcon,
} from "lucide-react"

import { Container } from "@/components/site/container"
import { cn } from "@/lib/utils"

import { ErrorBlock, FactDots, LoadingDetail } from "../parts"
import type { DetailModel } from "../types"
import { LineCard } from "./card"

const CHIP_ICON = {
  kind: TagIcon,
  count: LayersIcon,
  status: CircleCheckIcon,
  id: HashIcon,
} as const

const small = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "w-full justify-start bg-surface"
)

export function BandDetail({ model: m }: { model: DetailModel }) {
  if (m.state !== "ready")
    return (
      <>
        <div className="bg-(--band)">
          <Container className="flex min-h-[12rem] items-end py-10">
            <p className="text-lg text-muted">{m.back.label}</p>
          </Container>
        </div>
        <Container className="py-12">
          {m.state === "loading" ? (
            <LoadingDetail />
          ) : (
            <ErrorBlock error={m.error} />
          )}
        </Container>
      </>
    )
  return (
    <>
      <section aria-labelledby="detail-title" className="bg-(--band)">
        <Container className="flex min-h-[16rem] flex-col justify-center gap-8 py-10 lg:min-h-[18rem] lg:py-12">
          <ul className="flex flex-wrap gap-2 lg:gap-3">
            {m.chips.map((c) => {
              const Icon = CHIP_ICON[c.kind]
              return (
                <li
                  key={c.kind}
                  className="inline-flex min-h-10 items-center gap-2 rounded-[calc(var(--radius)*2)] bg-surface px-4 text-sm font-medium"
                >
                  <Icon aria-hidden className="size-4 text-muted" />
                  {c.label}
                </li>
              )
            })}
          </ul>
          <div className="flex flex-col gap-3">
            <h1
              id="detail-title"
              className="font-heading text-[2.25rem] leading-[1.15] font-bold tracking-tight lg:text-5xl"
            >
              {m.title}
            </h1>
            <p className="text-lg text-muted">
              {m.eyebrow} · {m.subtitle}
            </p>
          </div>
        </Container>
      </section>

      <Container className="grid gap-8 py-12 lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-16">
        <p className="text-xl leading-relaxed lg:max-w-2xl">{m.summary}</p>
        <ul className="flex flex-col gap-3 sm:max-w-52">
          <li>
            <a href={`#${m.commandId}`} className={small}>
              <ArrowDownIcon aria-hidden />
              {m.commandLabel}
            </a>
          </li>
          <li>
            <a href="#detail-units" className={small}>
              <ListIcon aria-hidden />
              {m.unitsTitle}
            </a>
          </li>
          <li>
            <Link href={m.back.href} className={small}>
              <ArrowLeftIcon aria-hidden />
              {m.back.label}
            </Link>
          </li>
        </ul>
      </Container>

      <Container>
        <div className="flex flex-col gap-12 border-t border-separator pt-12">
          <section
            aria-labelledby="detail-info"
            className="flex flex-col gap-4"
          >
            <h2 id="detail-info" className="text-xl font-bold">
              기본 정보
            </h2>
            <dl className="grid max-w-2xl grid-cols-[minmax(6.5rem,auto)_minmax(0,1fr)] gap-x-6 gap-y-2">
              {m.facts.map((f) => (
                <Fragment key={f.label}>
                  <dt className="text-muted">{f.label}</dt>
                  <dd>{f.value}</dd>
                </Fragment>
              ))}
              <dt className="text-muted">{m.placesLabel}</dt>
              <dd>
                <FactDots facts={m.places} />
              </dd>
            </dl>
          </section>

          <section
            id="detail-units"
            aria-labelledby="detail-units-title"
            className="flex scroll-mt-6 flex-col gap-4"
          >
            <h2 id="detail-units-title" className="text-xl font-bold">
              {m.unitsTitle}
            </h2>
            <ul className="flex max-w-4xl flex-col divide-y divide-separator border-y border-separator">
              {m.units.map((u) => (
                <li
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"
                >
                  <span>{u.label}</span>
                  <span className="flex items-center gap-2">
                    {u.mine && (
                      <Chip size="sm" variant="soft" color="accent">
                        {u.mineLabel}
                      </Chip>
                    )}
                    <Chip size="sm" variant="soft" color={u.tone}>
                      {u.status}
                    </Chip>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div
            id={m.commandId}
            className="max-w-2xl scroll-mt-6 rounded-(--card-radius) bg-surface p-5 shadow-surface ring-1 ring-separator lg:p-8"
          >
            {m.command}
          </div>
        </div>
      </Container>

      {m.related.items.length > 0 && (
        <Container className="flex flex-col gap-8 pt-16">
          <h2 className="text-[1.75rem] leading-tight font-bold tracking-tight lg:text-[2.25rem]">
            {m.related.title}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {m.related.items.slice(0, 4).map((t) => (
              <li key={t.id}>
                <LineCard tile={t} />
              </li>
            ))}
          </ul>
        </Container>
      )}
    </>
  )
}
