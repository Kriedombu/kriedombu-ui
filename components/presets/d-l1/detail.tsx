// D-L1 ② 상세 — 변형 이름 「d-l1」
// 근거: 도서관 잎 D-L1 책 상세(app/s/d-l1/books/[isbn]/page.tsx) — 샷에 없어 갤러리 과반 모양(S4a): 그림 왼쪽 2단 ·
//   오른쪽 제목 · 정보 · 흰 명령 카드 · 아래 같은 묶음 카드 줄(가운데 제목). 모양은 이 시안의 카드 문법(흰 카드 · 카드 아래 칩)
// 명령 칸(model.command)은 쓰는 쪽이 공용 명령 패널로 만들어 넘긴다
import { Fragment } from "react"

import { CoverPlaceholder } from "@/components/kit/placeholder"
import { Container } from "@/components/site/container"

import { ErrorBlock, FactDots, LoadingDetail, StatusTag } from "../parts"
import type { DetailModel } from "../types"
import { CardTile } from "./tile"

export function CardDetail({ model: m }: { model: DetailModel }) {
  if (m.state !== "ready")
    return (
      <Container className="pt-6 lg:pt-10">
        {m.state === "loading" ? (
          <LoadingDetail />
        ) : (
          <ErrorBlock error={m.error} />
        )}
      </Container>
    )
  return (
    <Container className="flex flex-col gap-20 pt-6 lg:pt-10">
      <div className="grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-3 self-start">
          <div className="rounded-(--card-radius) bg-surface px-10 py-9 shadow-surface">
            <CoverPlaceholder
              title={m.cover.title}
              sub={m.cover.sub}
              seed={m.cover.seed}
              className="mx-auto max-w-36 shadow-md md:max-w-52"
            />
          </div>
          <StatusTag status={m.status} />
        </div>
        <div className="flex min-w-0 flex-col gap-7">
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-[1.75rem] leading-snug font-medium tracking-tight md:text-[2rem]">
              {m.title}
            </h1>
            <p className="text-lg text-muted">
              <span className="text-link">{m.eyebrow}</span> · {m.subtitle}
            </p>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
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
          <div
            id={m.commandId}
            className="max-w-xl scroll-mt-6 rounded-(--card-radius) bg-surface p-5 shadow-surface sm:p-6"
          >
            {m.command}
          </div>
        </div>
      </div>
      {m.related.items.length > 0 && (
        <section
          aria-labelledby="detail-related"
          className="flex flex-col gap-8"
        >
          <h2
            id="detail-related"
            className="text-center font-heading text-[1.6rem] leading-tight font-normal tracking-tight"
          >
            {m.related.title}
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-8 lg:grid-cols-5 max-sm:[&>li:nth-child(n+5)]:hidden">
            {m.related.items.slice(0, 5).map((t) => (
              <li key={t.id}>
                <CardTile tile={t} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  )
}
