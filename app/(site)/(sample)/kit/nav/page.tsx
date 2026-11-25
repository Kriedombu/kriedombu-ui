import type { Metadata } from "next"
import Link from "next/link"
import { buttonVariants } from "@heroui/react"

import { MobileNav, NavLinks } from "@/components/site/site-nav"
import { reviewState } from "@/components/review/mode"
import { cn } from "@/lib/utils"

import { KitPage, KitSection, type SearchParams } from "../_parts/kit-page"

export const metadata: Metadata = { title: "메뉴 — 부품 견본" }

// 상태 스위치는 검토 모드에서만(일반 빌드는 무시 — backlog 14)
const STATES = [{ id: "open", label: "서랍 연 상태" }] as const

// 견본 — 메뉴(NavLinks · MobileNav). ?state=open이면 아래 견본 머리글의 서랍을 연 채로 연다(접근성 게이트가 연 서랍을 잰다)
const items = [
  { title: "부품 견본", href: "/kit" },
  { title: "메뉴", href: "/kit/nav" },
]

export default async function NavSamplePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const open = reviewState(STATES, (await searchParams).state) === "open"
  return (
    <KitPage
      title="메뉴"
      lead="넓으면 가로 메뉴, 좁으면 메뉴 단추 → 서랍. 맨 위 머리글이 이 부품을 쓴다."
      source="backlog 10 · B2"
    >
      <KitSection
        title="lg부터 가로 메뉴 · 왼쪽 서랍"
        note={
          <>
            breakpoint=&quot;lg&quot; · placement=&quot;left&quot;. 지금 있는
            곳은 주소와 맞는 링크 중 가장 긴 것 하나 — 이 화면에서는 「부품
            견본(/kit)」이 아니라 「메뉴(/kit/nav)」만 켜진다. 좁은 폭에서 서랍
            안 링크를 누르면 서랍이 닫힌다.
          </>
        }
      >
        <div className="flex h-16 items-center justify-between gap-4 rounded-(--card-radius) border border-separator px-4">
          <span className="font-bold">견본 머리글</span>
          <NavLinks items={items} label="견본 메뉴" breakpoint="lg" />
          <MobileNav
            items={items}
            title="견본 머리글"
            label="견본 메뉴"
            breakpoint="lg"
            placement="left"
            defaultOpen={open}
          >
            <Link
              href="/kit"
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              견본 목록으로
            </Link>
          </MobileNav>
        </div>
      </KitSection>

      <KitSection
        title="모양 변경 — classNames"
        note="부품은 바깥 요소를 className으로, 안쪽 칸(list · item · link …)을 classNames로 받는다. 안쪽 칸을 data-slot 선택자로 바깥에서 덮지 않는다 — 잔재 검사가 센다(backlog 28 · B42). 아래는 같은 NavLinks를 알약 모양으로 바꾼 것(넓은 폭에서 보인다)."
      >
        <div className="flex min-h-16 items-center rounded-(--card-radius) border border-separator px-4">
          <NavLinks
            items={items}
            label="알약 모양 견본 메뉴"
            classNames={{
              list: "gap-2",
              link: "rounded-full border border-separator px-4 aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground aria-[current=page]:no-underline",
            }}
          />
          <p className="text-sm text-muted md:hidden">
            가로 메뉴는 768px부터 보인다.
          </p>
        </div>
      </KitSection>

      <KitSection
        title="게이트"
        note='레이아웃 게이트가 360px에서 서랍을 열고 첫 링크를 누른다 — 서랍이 닫히고, 도착 화면에서 다시 열면 그 링크만 aria-current="page"여야 통과(scripts/check-layout.mjs).'
      >
        <p className="text-sm">
          연 서랍 보기:{" "}
          <Link
            href="/kit/nav?state=open"
            className="text-link underline underline-offset-4"
          >
            /kit/nav?state=open
          </Link>
        </p>
      </KitSection>
    </KitPage>
  )
}
