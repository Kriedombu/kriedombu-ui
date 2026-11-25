// D-L3 머리글 · 바닥글 — 변형 이름 「d-l3」
// 근거: 도서관 잎 D-L3(Dribbble 21702579 · components/sian/d-l3/site.tsx · brand.tsx) — 앱형 한 줄:
//   글자 로고(별 표) · 흰 검색 칸 · 아이콘 + 글자 탭(지금 있는 곳은 옅은 강조색 알약) · 동그란 계정
//   머리글은 화면 위에 남고 내려가면 얇아진다(76 → 56px · backlog 36 · components/site/sticky-header.tsx)
//   바닥글: 로고 | 한 줄. 좁은 폭(lg 아래)은 메뉴 단추 → 서랍, md 아래는 검색 · 계정도 서랍 안
// 탭 아이콘은 메뉴 값의 icon 이름(components/site/nav-icons.tsx) — 공용 NavLinks withIcons
import Link from "next/link"
import { UserRoundIcon } from "lucide-react"

import { SearchForm } from "@/components/kit/search-form"
import { Container } from "@/components/site/container"
import { MobileNav, NavLinks } from "@/components/site/site-nav"
import { StickyHeader } from "@/components/site/sticky-header"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { cn } from "@/lib/utils"

import type { ShellProps, ShellSite } from "../types"

/** 글자 로고 — 첫 낱말은 강조색, 별 표, 나머지는 글자색(낱말이 하나면 별 뒤에 그대로) */
export function AppLogo({
  site,
  className,
}: {
  site: Pick<ShellSite, "name" | "home">
  className?: string
}) {
  const [first, ...rest] = site.name.split(" ")
  return (
    <Link
      href={site.home}
      aria-label={site.name}
      className={cn(
        "inline-flex shrink-0 items-center text-[1.35rem] font-extrabold tracking-tight text-accent",
        className
      )}
    >
      <span aria-hidden>{first}</span>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="mx-0.5 size-[1.1rem] fill-(--badge)"
      >
        <path d="M12 2.5l2.6 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7l-5.7 3.4 1.5-6.5-5-4.4 6.6-.6z" />
      </svg>
      {rest.length > 0 && (
        <span aria-hidden className="text-foreground">
          {rest.join(" ")}
        </span>
      )}
    </Link>
  )
}

/** 동그란 계정 — 사람 표 + 이름(「○○ 님」 · 「로그인」) */
function Account({
  action,
  className,
}: {
  action: { label: string; href: string }
  className?: string
}) {
  return (
    <Link
      href={action.href}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline",
        className
      )}
    >
      <span
        aria-hidden
        className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent"
      >
        <UserRoundIcon className="size-5" />
      </span>
      {action.label}
    </Link>
  )
}

export function AppHeader({ site }: ShellProps) {
  const action = site.account ?? site.cta
  return (
    <StickyHeader>
      <Container className="flex h-[4.75rem] items-center gap-4 transition-[height,padding] group-data-[scrolled]/header:h-14 motion-reduce:transition-none xl:gap-6">
        <AppLogo site={site} />
        {site.search && (
          <SearchForm
            {...site.search}
            hideSubmit
            className="hidden w-72 md:flex lg:w-44 xl:w-80"
          />
        )}
        <NavLinks
          items={site.nav}
          breakpoint="lg"
          withIcons
          className="ml-auto"
          classNames={{
            list: "gap-1 xl:gap-2",
            link: "h-11 gap-2 rounded-full px-4 text-[0.95rem] whitespace-nowrap font-normal text-muted hover:text-accent aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold aria-[current=page]:text-accent-soft-foreground aria-[current=page]:no-underline",
          }}
        />
        {/* 해 · 달(backlog 38) — 가로 탭이 보이는 lg부터. 그 아래는 메뉴 서랍 안 한 줄. 단추 자리만큼 검색 칸을 줄였다(lg 56 → 44 · xl 96 → 80) —
            탭 글자가 두 줄로 꺾이지 않게(whitespace-nowrap) */}
        <ThemeToggle className="hidden lg:inline-flex" />
        {action && (
          <Account
            action={action}
            className="ml-auto hidden md:inline-flex lg:ml-2"
          />
        )}
        <MobileNav
          items={site.nav}
          title={site.name}
          breakpoint="lg"
          className="ml-auto md:ml-0"
        >
          {site.search && <SearchForm {...site.search} />}
          {action && <Account action={action} />}
        </MobileNav>
      </Container>
    </StickyHeader>
  )
}

export function AppFooter({ site }: ShellProps) {
  return (
    <footer className="mt-20 border-t border-separator">
      <Container className="flex flex-col gap-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <AppLogo site={site} className="text-lg" />
        <div className="flex flex-col gap-1 md:items-end">
          <nav aria-label="하단 메뉴">
            <ul className="flex flex-wrap gap-x-5">
              {site.footer.links.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className="inline-flex min-h-10 items-center hover:text-foreground"
                  >
                    {n.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p>
            © {new Date().getFullYear()} {site.footer.company}
            {site.footer.note && ` · ${site.footer.note}`}
          </p>
        </div>
      </Container>
    </footer>
  )
}
