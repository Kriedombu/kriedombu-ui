// D-L3 ③ 내 것 — 변형 이름 「d-l3」
// 근거: 도서관 잎 D-L3 내 대출 · 예약(app/s/d-l3/me/page.tsx) — 오른쪽 내 현황 칸의 문법을 넓힘:
//   옅은 칸(동그란 머리글자 · 이름 · 등급 | 흰 요약 숫자 칸 넷) → 진행 중 · 지난 것 흰 카드 두 열
// 진행 중 줄의 행동은 model이 넘긴다. 결과는 목록 위 알림 자리 — 쓰는 쪽이 CommandResultProvider로 감싼다
import { BadgeCheckIcon } from "lucide-react"

import { CommandResultSlot } from "@/components/command/command-result"
import { Container } from "@/components/site/container"

import {
  EmptyBlock,
  ErrorBlock,
  GuestBlock,
  LoadingRows,
  RowCards,
  StatCards,
} from "../parts"
import type { MeModel } from "../types"

const cards = "grid gap-4 md:grid-cols-2"
const card = "shadow-none"

export function PanelMe({ model: m }: { model: MeModel }) {
  return (
    <Container className="flex flex-col gap-8 pt-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[1.35rem] font-bold">{m.title}</h1>
        <p className="text-sm text-muted">{m.lead}</p>
      </div>
      {m.state === "guest" ? (
        <GuestBlock guest={m.guest} />
      ) : m.state === "loading" ? (
        <LoadingRows />
      ) : m.state === "error" ? (
        <ErrorBlock error={m.error} />
      ) : (
        <>
          <section
            aria-label="내 현황"
            className="grid grid-cols-1 gap-6 rounded-(--panel-radius) bg-(--panel) p-5 md:p-7 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-center"
          >
            {m.person && (
              <div className="flex flex-col items-center gap-2 text-center">
                <span
                  aria-hidden
                  className="grid size-24 place-items-center rounded-full bg-accent text-3xl font-bold text-accent-foreground ring-4 ring-surface"
                >
                  {m.person.initial}
                </span>
                <p className="mt-2 text-xl font-bold">{m.person.name} 님</p>
                <p className="inline-flex items-center gap-1.5 text-sm text-muted">
                  <BadgeCheckIcon
                    aria-hidden
                    className="size-4 text-(--badge)"
                  />
                  {m.person.badge}
                </p>
              </div>
            )}
            <StatCards stats={m.stats} itemClassName="shadow-none" />
          </section>
          <section aria-labelledby="me-active" className="flex flex-col gap-4">
            <h2
              id="me-active"
              className="font-heading text-[1.05rem] font-bold"
            >
              {m.active.title} {m.active.rows.length}
            </h2>
            <CommandResultSlot />
            {m.active.rows.length ? (
              <RowCards
                rows={m.active.rows}
                active
                className={cards}
                itemClassName={card}
              />
            ) : (
              <EmptyBlock empty={m.active.empty} />
            )}
          </section>
          <section aria-labelledby="me-past" className="flex flex-col gap-4">
            <h2 id="me-past" className="font-heading text-[1.05rem] font-bold">
              {m.past.title} {m.past.rows.length}
            </h2>
            {m.past.rows.length ? (
              <RowCards
                rows={m.past.rows}
                className={cards}
                itemClassName={card}
              />
            ) : (
              <EmptyBlock empty={m.past.empty} />
            )}
          </section>
        </>
      )}
    </Container>
  )
}
