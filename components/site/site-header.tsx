import Link from "next/link"
import { buttonVariants } from "@heroui/react"

import type { ShellProps } from "@/components/presets/types"
import { Container } from "@/components/site/container"
import { HeaderSearch } from "@/components/site/header-search"
import { MobileNav, NavLinks } from "@/components/site/site-nav"
import { StickyHeader } from "@/components/site/sticky-header"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { cn } from "@/lib/utils"

// 전역 헤더(기본 프리셋 base) — 로고 왼쪽, 가로 메뉴 가운데, 주요 행동 버튼 오른쪽.
// md(768px) 이상은 가로 메뉴(NavLinks), 미만은 서랍 메뉴(MobileNav) — 지금 있는 곳 · 서랍 닫힘은 components/site/site-nav.tsx
// 검색(site.search가 있으면): lg(1024px) 이상은 넓은 칸, 미만은 돋보기 → 위 서랍 — components/site/header-search.tsx
// 머리글은 화면 위에 남고 내려가면 얇아진다(64 → 48px) — 사용자 결정 D55(backlog 36)가 backlog 9의 「sticky 뺌」을 뒤집었다(components/site/sticky-header.tsx)
// 값은 셸 값(site)으로 받는다 — 템플릿 화면은 lib/site.ts, 프리셋 견본은 견본 레이아웃(components/presets/preset-shell.tsx)
export function SiteHeader({ site }: ShellProps) {
  const action = site.account ?? site.cta
  return (
    <StickyHeader className="border-separator">
      <Container className="flex h-16 items-center justify-between gap-6 transition-[height,padding] group-data-[scrolled]/header:h-12 motion-reduce:transition-none">
        <Link href={site.home} className="text-lg font-bold tracking-tight">
          {site.name}
        </Link>

        <NavLinks items={site.nav} />

        <div className="flex items-center gap-2">
          {site.search && <HeaderSearch {...site.search} />}
          {/* 해 · 달 — 가로 메뉴 폭(md)부터. 그 아래는 메뉴 서랍 안 한 줄(MobileNav · backlog 38) */}
          <ThemeToggle className="hidden md:inline-flex" />
          {action && (
            <Link
              href={action.href}
              className={cn(
                buttonVariants({ size: "lg" }),
                "hidden sm:inline-flex"
              )}
            >
              {action.label}
            </Link>
          )}

          <MobileNav items={site.nav} title={site.name}>
            {action && (
              <Link
                href={action.href}
                className={cn(buttonVariants({ size: "lg" }), "w-full")}
              >
                {action.label}
              </Link>
            )}
          </MobileNav>
        </div>
      </Container>
    </StickyHeader>
  )
}
