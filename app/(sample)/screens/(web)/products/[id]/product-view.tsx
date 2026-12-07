"use client"

// 화면3 본문 — 담기 · 견적 요청은 한 시도 한 키(처리 중 다시 눌러도 안 나감 · 단추 폭 그대로) · 결과는 토스트(자리 변화 0)
// 거절(재고 부족)과 손님(로그인 필요)은 단추 아래 알림(65) — 누르면 알림(05 60·70-27의 꼴). 품절은 84 자리의 글 + 단추 막힘
// 아래 내용은 오른쪽 열 단추 밑에서 펼치고 접는다(51 divided — 줄만 · 펼침 움직임, W2 판정 2-2) — 첫 칸(상품 정보)만 열림, 새로고침하면 처음 꼴(05 60·70-25)
// 문의는 단추가 아니라 75 글 링크(W2 판정 2-2) — 견본 앱에 문의 화면이 없어 갈 곳은 같은 쪽의 문의 글(#ask · 여쭘)
import { useRef, useState } from "react"
import { Package } from "lucide-react"
import {
  Alert,
  Button,
  ButtonGroup,
  ButtonLink,
  DetailList,
  DetailPage,
  DisclosureGroup,
  DisclosureItem,
  Gallery,
  Price,
  QuantityField,
  StatusBadge,
  TextLink,
  notify,
} from "kriedombu-ui"
import { useAttemptKey } from "kriedombu-ui/app"

import { won } from "@/lib/screens/copy"
import { isRetryable } from "@/lib/screens/result"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { ProductDetail, ScreenState } from "@/lib/screens/types"

import { post } from "../../../../_sample/client-api"

const c = screenCopy.detail
type Notice = {
  tone: "danger" | "warning"
  title: string
  text?: string
  login?: boolean
}

export function ProductView({
  product: p,
  state,
}: {
  product: ProductDetail
  state: ScreenState | null
}) {
  const [qty, setQty] = useState(1)
  const [busy, setBusy] = useState<"cart" | "quote" | null>(null)
  const attempt = useAttemptKey()
  const [notice, setNotice] = useState<Notice | null>(
    p.outcome?.kind === "reject"
      ? {
          tone: "danger",
          title: p.outcome.problem.title,
          text: p.outcome.problem.detail,
        }
      : p.outcome?.kind === "warn"
        ? {
            tone: "warning",
            title: p.outcome.warning.title,
            text: p.outcome.warning.detail,
          }
        : null
  )
  const soldOut = p.stock === "out"
  // 같은 일(task) 안의 두 번째 누름도 막는다 — 상태(busy)는 다음 그림에서야 바뀐다
  const running = useRef(false)
  const send = async (what: "cart" | "quote") => {
    if (running.current) return
    running.current = true
    setBusy(what)
    setNotice(null)
    const body = { productId: p.id, qty }
    const r = await post<{ warning?: { title: string; detail?: string } }>(
      what === "cart" ? "/cart" : "/quotes",
      body,
      attempt.keyFor(`${what}:${JSON.stringify(body)}`),
      state
    )
    attempt.settle(r.ok || !isRetryable(r))
    running.current = false
    setBusy(null)
    if (r.ok) {
      notify.success(what === "cart" ? c.added : c.quoted)
      if (r.data?.warning)
        notify.warning(r.data.warning.title, {
          description: r.data.warning.detail,
        })
      return
    }
    if (r.status === 401)
      setNotice({ tone: "danger", title: c.loginFirst, login: true })
    else
      setNotice({
        tone: "danger",
        title: r.problem.title,
        text: r.problem.detail,
      })
  }
  const images = Array.from({ length: p.photos }, (_, i) => ({
    id: `${p.id}-${i}`,
    large: null,
    small: null,
  }))
  // 반반 상세 — 제목은 구매 칸 맨 위(70 화면3 판정 — 사진 옆). 구매 칸 폭(최대 448)은 틀이 정한다.
  // 구매 칸도 내릴 때 따라옴(asideSticky — 결정 161 G7-5 · 부모 760부터 · 칸이 화면보다 길면 틀이 풂)
  return (
    <DetailPage
      data-testid="detail"
      asideWidth="half"
      asideSticky
      aside={
        <>
          {/* kui-allow no-page-skeleton: 제목은 구매 칸 맨 위(70 화면3 판정 — 사진 옆) — DetailPage 머리(header.title)는 두 칸 위에 서서 그 자리가 틀에 없음(빈틈 — 결정 161 ④ 보고) */}
          <h1 className="m-0 text-(length:--kui-t) leading-(--kui-t-lh) font-bold [overflow-wrap:anywhere]">
            {p.name}
          </h1>
          <p className="m-0 text-(length:--kui-x) leading-(--kui-x-lh) [overflow-wrap:anywhere] text-(--muted)">
            {p.spec}
          </p>
          <Price
            size="lg"
            label={c.priceLabel}
            value={
              p.isGuest
                ? screenCopy.products.guestPrice
                : soldOut
                  ? screenCopy.products.soldOut
                  : won(p.price)
            }
            note={p.isGuest || soldOut ? undefined : c.note}
          />
          {/* 재고 적음 · 신상품은 값 아래 배지 한 줄(품절은 값 자리 글) — 목록 카드의 배지와 같은 뜻을 상세에서도 보인다(W2 판정 2) */}
          {(p.stock === "low" || p.isNew) && (
            <div
              className="flex flex-wrap gap-(--kui-space-1)"
              data-testid="detail-badges"
            >
              {p.stock === "low" && (
                <StatusBadge tone="warning">
                  {screenCopy.products.low}
                </StatusBadge>
              )}
              {p.isNew && (
                <StatusBadge tone="info">
                  {screenCopy.products.isNew}
                </StatusBadge>
              )}
            </div>
          )}
          <QuantityField
            label={c.qtyLabel}
            itemName={p.name}
            value={qty}
            onChange={setQty}
            minValue={1}
            maxValue={999}
            isDisabled={soldOut}
            isPending={busy !== null}
          />
          <ButtonGroup>
            <Button
              onPress={() => send("cart")}
              isPending={busy === "cart"}
              isDisabled={soldOut}
              data-testid="cart"
            >
              {c.cart}
            </Button>
            <Button
              variant="outline"
              onPress={() => send("quote")}
              isPending={busy === "quote"}
              data-testid="quote"
            >
              {c.quote}
            </Button>
          </ButtonGroup>
          {notice && (
            <Alert
              tone={notice.tone}
              live={notice.tone === "danger" ? "alert" : "status"}
              title={notice.title}
              description={notice.text}
            >
              {notice.login && (
                <ButtonLink
                  size="sm"
                  variant="outline"
                  href={`/screens/login?next=/screens/products/${p.id}`}
                >
                  {c.login}
                </ButtonLink>
              )}
            </Alert>
          )}
          <DisclosureGroup
            variant="divided"
            defaultExpandedKeys={["info"]}
            aria-label={c.info}
          >
            <DisclosureItem id="info" title={c.info}>
              <DetailList
                items={[
                  { label: c.code, value: p.code },
                  { label: c.spec, value: p.spec },
                  { label: c.stock, value: c.stockText[p.stock] },
                  {
                    label: screenCopy.create.description2,
                    value: p.description || undefined,
                  },
                ]}
              />
            </DisclosureItem>
            <DisclosureItem id="shipping" title={c.shipping}>
              <p className="m-0">{c.shippingText}</p>
            </DisclosureItem>
            <DisclosureItem id="ask" title={c.ask}>
              <div className="flex flex-col items-start gap-(--kui-k)">
                <p id="ask" className="m-0">
                  {c.askText}
                </p>
                <TextLink href="#ask" isStandalone data-testid="ask-link">
                  {c.askButton}
                </TextLink>
              </div>
            </DisclosureItem>
          </DisclosureGroup>
        </>
      }
    >
      {/* kui-allow no-hand-sticky: 사진 칸이 머리글 아래에 붙어 따라옴(UC-화면3-02 · 70:234) — 틀의 따라옴은 옆칸(asideSticky)뿐이고 본문 칸 자리는 없음(빈틈 — 결정 161 ④ 보고) */}
      <div
        className="@min-[760px]:sticky @min-[760px]:top-(--kui-header-h)"
        data-testid="gallery-box"
      >
        <Gallery
          label={`${p.name} ${c.photos}`}
          images={images}
          fallbackIcon={<Package />}
        />
      </div>
    </DetailPage>
  )
}
