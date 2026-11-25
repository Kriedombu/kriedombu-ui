// D-L1 ① 메인 — 변형 이름 「d-l1」
// 근거: 도서관 잎 D-L1(Dribbble 11031094 · app/s/d-l1/page.tsx · components/sian/d-l1/guide-banner.tsx · cover-rail.tsx)
//   첫 화면 — 왼쪽 짙은 사선 상자형 배너 넘김(안내 넷 · 점 · 자동 넘김 없음) + 배너에 걸친 그림 / 오른쪽 묶음별 수 순위 칸 + 행동 단추
//   → 가운데 두 줄 제목 + 「모두 보기」 · 좌우 동그란 화살표 · 흰 카드 줄(카드 아래 할 수 있는가 칩)
// 넘김은 공용 Rail(components/kit/rail.tsx)을 칸마다 classNames로 바꿔 쓴다(배너: 단추 줄을 아래 · 표지 줄: 화살표를 제목 양옆)
// 쓰는 칸: slides · directory · catalogue (HomeModel)
import Link from "next/link"
import { Skeleton, buttonVariants } from "@heroui/react"

import { CoverPlaceholder } from "@/components/kit/placeholder"
import { Rail } from "@/components/kit/rail"
import { Container } from "@/components/site/container"
import { cn } from "@/lib/utils"

import { ErrorBlock, LoadingTiles } from "../parts"
import type {
  DirectoryModel,
  HomeModel,
  ShelfModel,
  SlideModel,
  TileModel,
} from "../types"
import { glow } from "./shell"
import { CardTile } from "./tile"

export function BannerHome({ model: m }: { model: HomeModel }) {
  return (
    <>
      <Container className="pt-4 lg:pt-8">
        <h1 className="sr-only">{m.title}</h1>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:gap-14 xl:gap-20">
          <Banner
            slides={m.slides}
            art={
              m.state === "ready" ? (
                <BannerArt items={m.catalogue.items.slice(0, 3)} />
              ) : null
            }
          />
          <Directory directory={m.directory} loading={m.state === "loading"} />
        </div>
      </Container>

      <Container className="mt-20">
        {m.state === "loading" ? (
          <LoadingTiles count={5} className="sm:grid-cols-5" />
        ) : m.state === "error" ? (
          <ErrorBlock error={m.error} />
        ) : (
          <ArrowRail shelf={m.catalogue} />
        )}
      </Container>
    </>
  )
}

/** 상자형 배너 넘김 — 짙은 사선 상자 안에 안내 한 장씩, 아래 왼쪽에 이전 · 점 · 다음 */
function Banner({
  slides,
  art,
}: {
  slides: SlideModel[]
  art: React.ReactNode
}) {
  return (
    <div className="relative isolate min-w-0">
      <Rail
        title="안내"
        controls="footer"
        className="relative gap-0"
        classNames={{
          header: "sr-only",
          list: "gap-0 pb-0 rounded-(--card-radius) bg-[linear-gradient(165deg,var(--hero)_35%,var(--hero-deep))] text-(--hero-foreground) md:w-[88%] md:[clip-path:polygon(0_0,100%_0,62%_100%,0_100%)]",
          item: "w-full",
          controls: "absolute bottom-5 left-4 z-10 gap-0.5 md:left-7",
          button:
            "size-8 min-w-8 border-0 bg-transparent text-(--hero-foreground) hover:bg-(--hero-foreground)/15 focus-visible:ring-(--hero-foreground)",
          dot: "focus-visible:ring-(--hero-foreground)",
          mark: "bg-(--hero-foreground)/45 group-aria-[current=true]/dot:bg-(--hero-foreground)",
        }}
      >
        {slides.map((s) => (
          <div
            key={s.tag}
            className="flex flex-col items-start gap-4 px-6 pt-8 pb-20 md:min-h-[22rem] md:px-9 md:pt-11 md:pr-[44%]"
          >
            <span className="rounded-[calc(var(--radius)*2)] bg-(--hero-tag) px-3 py-1 text-xs font-semibold text-(--hero-tag-foreground)">
              {s.tag}
            </span>
            <h3 className="text-[1.45rem] leading-snug font-medium md:text-[1.7rem]">
              {s.heading.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h3>
            <p className="max-w-md text-sm leading-relaxed text-(--hero-muted)">
              {s.text}
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              {s.actions.map((a) => (
                <Link
                  key={a.href + a.label}
                  href={a.href}
                  className={cn(
                    buttonVariants({
                      variant: a.primary ? "primary" : "ghost",
                    }),
                    "h-11 px-6 font-semibold",
                    !a.primary &&
                      "bg-(--hero-tag) text-(--hero-tag-foreground) hover:bg-(--hero-tag)/80"
                  )}
                >
                  {a.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </Rail>
      {art && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] md:block"
        >
          {art}
        </div>
      )}
    </div>
  )
}

/** 배너에 걸친 그림 — 옅은 원 + 칸 그림 셋(장식) */
function BannerArt({ items }: { items: TileModel[] }) {
  const tilt = [
    "-rotate-12 -translate-x-16",
    "z-10",
    "rotate-12 translate-x-16",
  ]
  return (
    <div className="relative grid h-full place-items-center">
      <div className="absolute size-60 rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,var(--background))] xl:size-72" />
      <div className="relative grid place-items-center">
        {items.map((t, i) => (
          <CoverPlaceholder
            key={t.id}
            title={t.cover.title}
            sub={t.cover.sub}
            seed={t.cover.seed}
            className={cn(
              "col-start-1 row-start-1 w-28 shadow-xl xl:w-32",
              tilt[i]
            )}
          />
        ))}
      </div>
    </div>
  )
}

/** 묶음별 수 순위 칸 — 동그라미 글자 · 이름 · 보조 줄 · 옅은 강조색 수 + 아래 행동 단추
 *  실패(d.error)는 이 칸만 — 첫 화면의 다른 칸(배너 · 표지 줄)과 따로 그린다 */
function Directory({
  directory: d,
  loading,
}: {
  directory: DirectoryModel
  loading: boolean
}) {
  const id = "home-directory"
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h2 id={id} className="text-xl font-medium">
        {d.title}
      </h2>
      {loading ? (
        <div
          role="status"
          aria-label={`${d.title} — 불러오는 중`}
          className="mt-4 flex flex-col gap-5"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} aria-hidden className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-4 flex-1 rounded" />
            </div>
          ))}
        </div>
      ) : d.error ? (
        <p data-slot="directory-error" className="mt-4 text-sm text-muted">
          {d.error}
        </p>
      ) : (
        <ol className="mt-3 flex flex-col divide-y divide-separator">
          {d.rows.map((r) => (
            <li key={r.id}>
              <Link
                href={r.href}
                className="group flex items-center gap-3 py-4"
              >
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-(--hero) text-sm font-semibold text-(--hero-foreground)"
                >
                  {r.mark}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium group-hover:underline">
                    {r.title}
                  </span>
                  <span className="text-xs text-muted">{r.meta}</span>
                </span>
                <span className="shrink-0 rounded-[calc(var(--radius)*2.5)] bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent-soft-foreground tabular-nums">
                  <span className="sr-only">{r.valueLabel} </span>
                  {r.value}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {d.more && (
        <Link
          href={d.more.href}
          className={cn(
            buttonVariants(),
            "mt-6 h-11 self-center px-6 font-semibold",
            glow
          )}
        >
          {d.more.label}
        </Link>
      )}
    </section>
  )
}

/** 표지 줄 — 가운데 두 줄 제목 + 행동 단추, 제목 양옆 동그란 화살표, 흰 카드 줄 */
function ArrowRail({ shelf }: { shelf: ShelfModel }) {
  const lines = shelf.lines ?? [shelf.title]
  return (
    <Rail
      title={lines.map((l, i) => (
        <span key={l} className="block">
          {l}
          {i < lines.length - 1 ? " " : ""}
        </span>
      ))}
      label={shelf.label}
      dots={false}
      action={
        shelf.more && (
          <Link
            href={shelf.more.href}
            className={cn(
              buttonVariants(),
              "col-start-2 row-start-2 h-11 justify-self-center px-6 font-semibold",
              glow
            )}
          >
            {shelf.more.label}
          </Link>
        )
      }
      classNames={{
        header:
          "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-5",
        intro: "col-start-2 row-start-1 items-center text-center",
        heading:
          "text-[1.6rem] leading-tight font-normal tracking-tight md:text-[2rem]",
        controls: "contents",
        button:
          "size-10 rounded-full border-0 bg-default text-foreground hover:bg-default-hover",
        prev: "col-start-1 row-start-1",
        next: "col-start-3 row-start-1",
        list: "-mx-4 mt-4 scroll-px-4 gap-5 px-4 pt-3 pb-8 md:mt-8 md:gap-8",
        item: "w-[62%] sm:w-[calc((100%-2*1.25rem)/3)] md:w-[calc((100%-2*2rem)/3)] lg:w-[calc((100%-4*2rem)/5)]",
      }}
    >
      {shelf.items.map((t) => (
        <CardTile key={t.id} tile={t} />
      ))}
    </Rail>
  )
}
