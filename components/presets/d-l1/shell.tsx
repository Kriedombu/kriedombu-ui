// D-L1 머리글 · 바닥글 — 변형 이름 「d-l1」(w-l3도 고른다)
// 근거: 도서관 잎 D-L1(Dribbble 11031094 · components/sian/d-l1/site.tsx) — 한 줄: 로고 · 글자 메뉴(지금 있는 곳은 진하게 ·
//   나머지 옅게 · 한 칸만 강조색) · 오른쪽 테두리 검색 칸 · 강조색 단추(계정 · 주요 행동, 아래로 번지는 그림자)
// 머리글은 화면 위에 남고 내려가면 얇아진다(80 → 56px · backlog 36 · components/site/sticky-header.tsx)
// 바닥글: 로고 + 한 줄 설명 | 하단 메뉴. 좁은 폭(lg 아래)은 메뉴 단추 → 서랍(검색 · 계정은 서랍 안)
import Link from "next/link"
import { buttonVariants } from "@heroui/react"

import { SearchForm } from "@/components/kit/search-form"
import { Container } from "@/components/site/container"
import { MobileNav, NavLinks } from "@/components/site/site-nav"
import { StickyHeader } from "@/components/site/sticky-header"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { cn } from "@/lib/utils"

import type { ShellProps, ShellSite } from "../types"

/** 강조색 단추 아래로 번지는 그림자(근거의 붉은 번짐) — 값은 토큰 --accent-glow(app/globals.css · 다크는 끈다) */
export const glow = "[box-shadow:var(--accent-glow)]"

/** 로고 — 겹친 삼각 표(강조색 테두리 · 짙은 칸 색) + 이름 */
export function BarLogo({
  site,
  className,
}: {
  site: Pick<ShellSite, "name" | "home">
  className?: string
}) {
  return (
    <Link
      href={site.home}
      className={cn("inline-flex shrink-0 items-center gap-2.5", className)}
    >
      <svg aria-hidden viewBox="0 0 32 32" className="size-8">
        <path
          d="M5 5.5 27.5 9 12.5 27.5Z"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 11 21 12.6 14 21.2Z"
          fill="var(--hero)"
          stroke="var(--hero)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[1.05rem] font-semibold tracking-tight">
        {site.name}
      </span>
    </Link>
  )
}

export function BarHeader({ site }: ShellProps) {
  const action = site.account ?? site.cta
  return (
    <StickyHeader>
      <Container className="flex h-20 items-center gap-8 transition-[height,padding] group-data-[scrolled]/header:h-14 motion-reduce:transition-none">
        <BarLogo site={site} />
        <NavLinks
          items={site.nav}
          breakpoint="lg"
          classNames={{
            list: "gap-5 xl:gap-7",
            link: "px-0 text-sm font-normal text-muted hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:no-underline data-[emphasis=true]:font-medium data-[emphasis=true]:text-accent",
          }}
        />
        <div className="ml-auto hidden items-center gap-4 lg:flex">
          {site.search && (
            <SearchForm {...site.search} hideSubmit className="w-48 xl:w-64" />
          )}
          {/* 해 · 달(backlog 38) — lg 아래는 메뉴 서랍 안 한 줄 */}
          <ThemeToggle />
          {action && (
            <Link
              href={action.href}
              className={cn(
                buttonVariants(),
                "h-11 min-w-28 px-6 font-semibold",
                glow
              )}
            >
              {action.label}
            </Link>
          )}
        </div>
        <MobileNav
          items={site.nav}
          title={site.name}
          breakpoint="lg"
          className="ml-auto"
        >
          {site.search && <SearchForm {...site.search} />}
          {action && (
            <Link
              href={action.href}
              className={cn(buttonVariants({ size: "lg", fullWidth: true }))}
            >
              {action.label}
            </Link>
          )}
        </MobileNav>
      </Container>
    </StickyHeader>
  )
}

export function BarFooter({ site }: ShellProps) {
  return (
    <footer className="mt-24 border-t border-separator">
      <Container className="flex flex-col gap-6 py-10 text-sm md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <BarLogo site={site} />
          <p className="text-muted">
            © {new Date().getFullYear()} {site.footer.company}
            {site.footer.note && ` · ${site.footer.note}`}
          </p>
        </div>
        <nav aria-label="하단 메뉴">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {site.footer.links.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="inline-flex min-h-10 items-center text-muted hover:text-foreground"
                >
                  {n.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  )
}
