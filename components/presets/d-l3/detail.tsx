// D-L3 ② 상세 — 변형 이름 「d-l3」
// 근거: 도서관 잎 D-L3 책 상세(app/s/d-l3/books/[isbn]/page.tsx) — 샷에 없어 갤러리 과반(S4a): 그림 왼쪽 · 정보 2단 ·
//   아래 같은 묶음 줄. 명령 자리는 가까운 도메인 과반 「오른쪽 명령 칸」을 이 시안의 오른쪽 칸 문법(옅은 칸 안 흰 카드)으로
// 명령 칸(model.command)은 쓰는 쪽이 공용 명령 패널로 만들어 넘긴다
import { Fragment } from "react"
import { CheckIcon } from "lucide-react"
import { Chip } from "@heroui/react"

import { CoverPlaceholder } from "@/components/kit/placeholder"
import { Container } from "@/components/site/container"

import { ErrorBlock, FactDots, LoadingDetail } from "../parts"
import type { DetailModel } from "../types"
import { CoverTile } from "./tile"

export function PanelDetail({ model: m }: { model: DetailModel }) {
  if (m.state !== "ready")
    return (
      <Container className="pt-4">
        {m.state === "loading" ? (
          <LoadingDetail />
        ) : (
          <ErrorBlock error={m.error} />
        )}
      </Container>
    )
  return (
    <Container className="flex flex-col gap-14 pt-4">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10">
        <div className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-[11rem_minmax(0,1fr)] md:grid-cols-[14rem_minmax(0,1fr)]">
          <div className="relative mx-auto w-44 self-start sm:w-full">
            <CoverPlaceholder
              title={m.cover.title}
              sub={m.cover.sub}
              seed={m.cover.seed}
              className="shadow-md"
            />
            {m.status.open && (
              <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-(--badge) py-1 pr-2.5 pl-2 text-xs font-semibold text-(--badge-foreground) shadow-sm">
                <CheckIcon aria-hidden className="size-3.5" />
                {m.status.short}
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <p className="text-sm text-muted">{m.eyebrow}</p>
              <h1 className="font-heading text-[1.6rem] leading-snug font-bold md:text-[1.9rem]">
                {m.title}
              </h1>
              <p className="text-muted">{m.subtitle}</p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 rounded-(--card-radius) bg-surface p-5 text-sm">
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
            <section
              aria-labelledby="detail-units"
              className="flex flex-col gap-2"
            >
              <h2 id="detail-units" className="font-heading font-bold">
                {m.unitsTitle}
              </h2>
              <ul className="flex flex-col divide-y divide-separator rounded-(--card-radius) bg-surface px-4">
                {m.units.map((u) => (
                  <li
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-sm"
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
          </div>
        </div>
        <div
          id={m.commandId}
          className="scroll-mt-6 self-start rounded-(--panel-radius) bg-(--panel) p-3 sm:p-4"
        >
          <div className="rounded-(--card-radius) bg-surface p-5">
            {m.command}
          </div>
        </div>
      </div>
      {m.related.items.length > 0 && (
        <section
          aria-labelledby="detail-related"
          className="flex flex-col gap-5"
        >
          <h2
            id="detail-related"
            className="font-heading text-[1.05rem] font-bold"
          >
            {m.related.title}
          </h2>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {m.related.items.slice(0, 6).map((t) => (
              <li key={t.id}>
                <CoverTile tile={t} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  )
}
