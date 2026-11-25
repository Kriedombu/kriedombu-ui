// W-L3 ① 메인 — 변형 이름 「w-l3」(배치만 — 글꼴 · 요소는 D 계열)
// 근거: 도서관 잎 W-L3(826 Digital · app/s/w-l3/page.tsx) — 첫 화면 좌우 나눔(화면 높이의 2/3): 왼쪽 큰 제목 · 글 · 단추 둘 |
//   오른쪽 사진 자리(넓은 폭만) → 넘기는 카드 줄 둘(묶음 제목 + 오른쪽 동그란 화살표) → 묶음 카드 셋 → 안내 상자
// 바꾼 것(사용자 판정 2026-10-08 「글꼴 · 요소 불만」): 진한 파랑 · 노랑 색면 → 옅은 띠(--band) · 표시용 제목 글꼴(도현) → Pretendard ·
//   굵은 검정 테두리 상자 → 옅은 칸 · 각진 노랑 단추 → 평범한 HeroUI 단추
// 쓰는 칸: hero · primary · secondary · directory · notes (HomeModel)
import Link from "next/link"
import { buttonVariants } from "@heroui/react"
import { ArrowRightIcon } from "lucide-react"

import { PhotoPlaceholder } from "@/components/kit/placeholder"
import { Rail } from "@/components/kit/rail"
import { Container } from "@/components/site/container"
import { cn } from "@/lib/utils"

import { ErrorBlock, LoadingTiles } from "../parts"
import type { HomeModel, ShelfModel } from "../types"
import { LineCard } from "./card"

/** 넘기는 카드 줄 — 묶음 제목 · 한 줄 설명 왼쪽, 동그란 화살표 오른쪽(공용 Rail 기본 배치) */
function CardRail({ shelf }: { shelf: ShelfModel }) {
  return (
    <Rail
      title={shelf.title}
      description={shelf.description}
      label={shelf.label}
      dots={false}
      classNames={{
        header: "gap-4",
        heading:
          "text-[1.75rem] leading-tight font-bold tracking-tight lg:text-[2.25rem]",
        description: "text-base",
        button: "size-10 rounded-full",
        list: "-mx-4 scroll-px-4 gap-5 px-4 pt-2 pb-4",
        item: "w-[17rem] sm:w-[20rem] lg:w-[calc((100%-3*1.25rem)/4)]",
      }}
    >
      {shelf.items.map((t) => (
        <LineCard key={t.id} tile={t} />
      ))}
    </Rail>
  )
}

export function SplitHome({ model: m }: { model: HomeModel }) {
  return (
    <>
      <section
        aria-labelledby="home-hero"
        className="relative overflow-hidden bg-(--band)"
      >
        <Container className="relative z-10 flex min-h-[24rem] items-center py-12 lg:min-h-[26rem]">
          <div className="flex max-w-xl flex-col items-start gap-6 lg:w-[54%] lg:max-w-none lg:pr-10">
            <h1
              id="home-hero"
              className="font-heading text-[2.25rem] leading-[1.18] font-bold tracking-tight lg:text-[3rem]"
            >
              {m.hero.heading.map((line, i) => (
                <span key={line} className="block">
                  {line}
                  {i < m.hero.heading.length - 1 ? " " : ""}
                </span>
              ))}
            </h1>
            <p className="text-lg leading-relaxed text-muted">{m.hero.text}</p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              {m.hero.actions.map((a) => (
                <Link
                  key={a.href + a.label}
                  href={a.href}
                  className={cn(
                    buttonVariants({
                      size: "lg",
                      variant: a.primary ? "primary" : "outline",
                    }),
                    "w-full px-7 sm:w-auto",
                    !a.primary && "bg-surface"
                  )}
                >
                  {a.label}
                </Link>
              ))}
            </div>
          </div>
        </Container>
        <PhotoPlaceholder className="absolute inset-y-0 right-0 hidden w-[42%] rounded-none lg:block" />
      </section>

      <Container className="flex flex-col gap-20 pt-16 lg:pt-20">
        {m.state === "loading" ? (
          <LoadingTiles count={4} className="sm:grid-cols-4" />
        ) : m.state === "error" ? (
          <ErrorBlock error={m.error} />
        ) : (
          <>
            <CardRail shelf={m.primary} />
            <CardRail shelf={m.secondary} />
            <section
              aria-labelledby="home-directory"
              className="flex flex-col gap-8"
            >
              <h2
                id="home-directory"
                className="text-[1.75rem] leading-tight font-bold tracking-tight lg:text-[2.25rem]"
              >
                {m.directory.title}
              </h2>
              {m.directory.error ? (
                <p data-slot="directory-error" className="text-muted">
                  {m.directory.error}
                </p>
              ) : (
                <ul className="grid gap-5 md:grid-cols-3">
                  {m.directory.rows.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-col items-start gap-3 rounded-(--card-radius) bg-(--panel) p-6"
                    >
                      <h3 className="text-2xl font-bold">{r.title}</h3>
                      <p className="text-sm text-muted">
                        {r.meta} — {r.valueLabel} {r.value}
                      </p>
                      <Link
                        href={r.href}
                        className="mt-2 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-link underline underline-offset-4"
                      >
                        {r.linkLabel}
                        <ArrowRightIcon aria-hidden className="size-4" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        <section
          aria-labelledby="home-notes"
          className="rounded-(--card-radius) bg-(--band) p-6 lg:p-10"
        >
          <h2
            id="home-notes"
            className="text-[1.75rem] leading-tight font-bold tracking-tight"
          >
            {m.notes.title}
          </h2>
          <ul className="mt-6 grid list-disc gap-x-12 gap-y-3 pl-5 leading-relaxed md:grid-cols-2">
            {m.notes.items.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  )
}
