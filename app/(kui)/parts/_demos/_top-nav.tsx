"use client"

// 80 데모의 클라이언트 쪽 — 드로어 아래 항목 하나는 점 붙은 NavDrawer.Row로, 하나는 서버 쪽(top-nav.tsx)이 이름(NavDrawerRow)으로 만들어 전달한다(D6)
import { Heart, ReceiptText, ShoppingCart } from "lucide-react"
import type { ReactNode } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import {
  AppLink,
  Button,
  HeaderIconLink,
  NavDrawer,
  NavLinks,
  NavLocation,
  Shell,
  StickyHeader,
  ThemeToggle,
  currentHref,
  type NavItem,
} from "kriedombu-ui"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

const ITEMS: NavItem[] = [
  { href: "/parts/top-nav", label: "상품" },
  { href: "/parts/top-nav?tab=quote", label: "견적" },
  { href: "/parts/button", label: "주문" },
  { href: "/parts/footer", label: "고객센터", isEmphasis: true },
]

const MENU = ["/products", "/products?sort=new", "/", "/#faq"]
/** UC-80-04 — 주소 /products/12?sort=new: 쿼리 링크는 「같은 경로」일 때만이라 /products(명세 · 대런) */
const PICK = currentHref(MENU, "/products/12", "?sort=new")
/** 같은 경로 + 그 쿼리가 모두 있음(다른 쿼리가 더 붙어도) → 쿼리 링크 */
const PICK2 = currentHref(MENU, "/products", "?page=2&sort=new")
/** 해시 링크는 고르지 않음 */
const PICK3 = currentHref(["/#faq"], "/", "")

export default function TopNavClient({ serverRow }: { serverRow: ReactNode }) {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  return (
    <NavLocation value={{ pathname, search }}>
      <Shell data-testid="shell">
        <StickyHeader data-testid="header">
          <AppLink
            href="/parts/top-nav"
            data-testid="brand"
            data-slot="demo-brand"
            style={{
              display: "inline-flex",
              alignItems: "center",
              minHeight: 32,
              fontWeight: 700,
              color: "inherit",
              textDecoration: "none",
              marginInlineEnd: 16,
            }}
          >
            크리돔부
          </AppLink>
          <NavLinks data-testid="links" items={ITEMS} />
          <span style={{ flex: 1 }} />
          <HeaderIconLink
            data-testid="wish"
            href="/parts/top-nav?wish=1"
            label="찜"
            icon={<Heart />}
            isWideOnly
          />
          <HeaderIconLink
            data-testid="quote"
            href="/parts/top-nav?quote=1"
            label="견적함"
            icon={<ReceiptText />}
            count={2}
          />
          <HeaderIconLink
            data-testid="cart"
            href="/parts/top-nav?cart=1"
            label="장바구니"
            icon={<ShoppingCart />}
            count={4}
          />
          <NavDrawer data-testid="drawer" items={ITEMS} title="크리돔부">
            {serverRow}
            <NavDrawer.Row href="/parts/top-nav?cart=1" data-testid="row-cart">
              장바구니
            </NavDrawer.Row>
            <ThemeToggle variant="row" data-testid="mode-row" />
            <form
              data-testid="drawer-form"
              role="search"
              onSubmit={(e) => e.preventDefault()}
              style={{ display: "flex", gap: 8, paddingTop: 12 }}
            >
              <input
                aria-label="상품 검색"
                className="max-w-full min-w-0 border px-2"
              />
              <Button type="submit" variant="outline">
                검색
              </Button>
            </form>
          </NavDrawer>
        </StickyHeader>
        <Section id="pick" title="지금 위치 선택(currentHref)">
          <TestOut data-testid="pick">{PICK}</TestOut>
          <TestOut data-testid="pick2">{PICK2}</TestOut>
          <TestOut data-testid="pick3">{String(PICK3)}</TestOut>
          <NavLinks
            data-testid="fixed"
            label="고정 지금 위치"
            items={ITEMS}
            current="/parts/button"
          />
        </Section>
        <Section id="counts" title="수 배지 — 0 · 99 넘음">
          <div className="demo-row">
            <HeaderIconLink
              data-testid="zero"
              href="/parts/top-nav?z=1"
              label="알림"
              icon={<ReceiptText />}
              count={0}
            />
            <HeaderIconLink
              data-testid="many"
              href="/parts/top-nav?m=1"
              label="장바구니"
              icon={<ShoppingCart />}
              count={120}
            />
          </div>
        </Section>
        <div
          data-testid="body"
          className="demo-col"
          style={{ paddingBlock: 24 }}
        >
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} style={{ minHeight: 120 }}>
              <Button variant="outline" data-testid={`b-${i}`}>
                본문 버튼 {i + 1}
              </Button>
            </div>
          ))}
          <div id="end" data-testid="spacer" />
        </div>
      </Shell>
    </NavLocation>
  )
}
