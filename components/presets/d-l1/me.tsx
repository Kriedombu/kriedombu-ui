// D-L1 ③ 내 것 — 변형 이름 「d-l1」(w-l3도 고른다)
// 근거: 도서관 잎 D-L1 내 대출 · 예약(app/s/d-l1/me/page.tsx) — 샷에 없어 갤러리 과반 모양(S4a): 요약 숫자 넷 · 카드 줄 ·
//   상태 칩 · 줄마다 행동. 모양은 이 시안의 카드 문법(흰 카드 · 큰 둥근 모서리 · 아래로 번지는 그림자)
// 진행 중 줄의 행동(되돌릴 수 없는 명령)은 model이 넘긴다. 결과는 목록 위 알림 자리 — 쓰는 쪽이 CommandResultProvider로 감싼다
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

export function CardsMe({ model: m }: { model: MeModel }) {
  return (
    <Container className="flex flex-col gap-10 pt-6 lg:pt-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[2rem] leading-tight font-medium tracking-tight">
          {m.title}
        </h1>
        <p className="text-muted">{m.lead}</p>
      </div>
      {m.state === "guest" ? (
        <GuestBlock guest={m.guest} />
      ) : m.state === "loading" ? (
        <LoadingRows />
      ) : m.state === "error" ? (
        <ErrorBlock error={m.error} />
      ) : (
        <>
          <StatCards stats={m.stats} />
          <section aria-labelledby="me-active" className="flex flex-col gap-4">
            <h2 id="me-active" className="text-xl font-medium">
              {m.active.title}{" "}
              <span className="text-accent tabular-nums">
                {m.active.rows.length}
              </span>
            </h2>
            <CommandResultSlot />
            {m.active.rows.length ? (
              <RowCards rows={m.active.rows} active />
            ) : (
              <EmptyBlock empty={m.active.empty} />
            )}
          </section>
          <section aria-labelledby="me-past" className="flex flex-col gap-4">
            <h2 id="me-past" className="text-xl font-medium">
              {m.past.title}{" "}
              <span className="text-muted tabular-nums">
                {m.past.rows.length}
              </span>
            </h2>
            {m.past.rows.length ? (
              <RowCards rows={m.past.rows} />
            ) : (
              <EmptyBlock empty={m.past.empty} />
            )}
          </section>
        </>
      )}
    </Container>
  )
}
