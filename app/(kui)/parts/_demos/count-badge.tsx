"use client"

import { useState } from "react"
import {
  Heart,
  ReceiptText,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react"
import {
  Button,
  ButtonLink,
  CountBadge,
  HeaderIconLink,
  IconButton,
} from "kriedombu-ui"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

const COUNTS = [0, 1, 9, 99, 100, 1234]

/** 머리글의 아이콘 단추 — 그림 20 */
const Cart = ({ n, id }: { n: number; id?: string }) => (
  <CountBadge.Anchor count={n} data-testid={id}>
    <IconButton
      variant="ghost"
      label="장바구니"
      icon={<ShoppingCart size={20} />}
    />
  </CountBadge.Anchor>
)

export default function CountBadgeDemo() {
  const [n, setN] = useState(3)
  const [pressed, setPressed] = useState(0)
  return (
    <>
      <Section id="inline" title="줄 안">
        <div className="demo-row">
          {COUNTS.map((c) => (
            <span key={c} data-testid={`in-${c}`}>
              <CountBadge count={c} />
            </span>
          ))}
          <span data-testid="max-9">
            <CountBadge count={9} max={9} />
          </span>
          <span data-testid="max-10">
            <CountBadge count={10} max={9} />
          </span>
          <span data-testid="negative">
            <CountBadge count={-2} />
          </span>
          <span data-testid="fraction">
            <CountBadge count={2.7} />
          </span>
        </div>
      </Section>
      <Section id="overlap" title="아이콘에 겹침">
        <div className="demo-row">
          {COUNTS.map((c) => (
            <Cart key={c} n={c} id={`over-${c}`} />
          ))}
          <CountBadge.Anchor
            count={4}
            data-testid="own-label"
            label={(c) => `상품 ${c}개`}
          >
            <ButtonLink
              href="/parts/button"
              variant="ghost"
              aria-label="찜한 상품"
            >
              <Heart size={20} />
            </ButtonLink>
          </CountBadge.Anchor>
          <CountBadge.Anchor count={2} data-testid="own-id">
            <IconButton
              id="filter-button"
              variant="ghost"
              label="필터"
              icon={<SlidersHorizontal size={20} />}
            />
          </CountBadge.Anchor>
        </div>
      </Section>
      <Section id="change" title="바뀜">
        <div className="demo-row">
          <Cart n={n} id="live" />
          <Button
            variant="outline"
            data-testid="add"
            onPress={() => setN((v) => v + 1)}
          >
            담기
          </Button>
          <Button variant="outline" data-testid="clear" onPress={() => setN(0)}>
            비우기
          </Button>
          <span data-testid="digit">
            <CountBadge count={n} />
          </span>
        </div>
      </Section>
      <Section id="header" title="헤더 320 — 나란한 아이콘 버튼">
        <div
          data-testid="header"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            maxWidth: 320,
            borderBottom: "1px solid var(--border)",
            paddingInline: 16,
          }}
        >
          <Cart n={100} id="h-cart" />
          <CountBadge.Anchor count={100} data-testid="h-filter">
            <IconButton
              variant="ghost"
              label="필터"
              icon={<SlidersHorizontal size={20} />}
              onPress={() => setPressed((v) => v + 1)}
            />
          </CountBadge.Anchor>
        </div>
        <TestOut data-testid="pressed">{pressed}</TestOut>
      </Section>
      <Section
        id="sample"
        title="시안 70r과 같은 값 — 헤더 아이콘 링크(80) 견적함 1 · 장바구니 3"
      >
        <div className="demo-row">
          <HeaderIconLink
            data-testid="h-quote-1"
            href="/parts/count-badge?at=quote"
            label="견적함"
            icon={<ReceiptText />}
            count={1}
          />
          <HeaderIconLink
            data-testid="h-cart-3"
            href="/parts/count-badge?at=cart"
            label="장바구니"
            icon={<ShoppingCart />}
            count={3}
          />
        </div>
      </Section>
    </>
  )
}
