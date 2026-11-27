"use client"

// 화면4 폼 — 왼쪽 48 판들(받는 곳 13 · 21, 결제 방법 30), 오른쪽 54 요약 판(45 합계 + 꽉 찬 주 단추)
// 주문: 검사 → 첫 오류 칸에 초점(116 요약은 쓰지 않음) · 한 시도 한 키(열 번 눌러도 · 끊긴 뒤 다시 보내도 주문 하나) ·
// 거절(금액이 바뀜)은 폼 위 65 알림 한 번 · 성공은 완료 화면으로 replace(05 60·70-26) · 적다가 떠나면 61
// 붙기 전 제출은 아무 일도 하지 않는다(method="dialog" — 대화 상자 밖 폼은 보내지도 옮기지도 않음)
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  AddressFields,
  Alert,
  Button,
  ChoiceCard,
  Field,
  Panel,
  Split,
  SummaryPanel,
  TotalsList,
  useSave,
  type AddressValue,
  type Postcode,
} from "kriedombu-ui"

import { won } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { Checkout, PlacedOrder, ScreenState } from "@/lib/screens/types"

import { post, toSave } from "../../../_sample/client-api"
import { useDirtyGuard } from "../../../_sample/dirty-guard"

const c = screenCopy.checkout

/** 견본의 우편번호 창 — 실제 창은 앱의 것(명세). 고르면 견본 주소를 넣는다 */
const POSTCODE: Postcode = {
  open: async (done) => done("13487", "경기도 성남시 분당구 판교로 1"),
}

export function CheckoutForm({
  data,
  state,
  layout,
}: {
  data: Checkout
  state: ScreenState | null
  layout: "side" | "one"
}) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)
  const guard = useDirtyGuard()
  const [addr, setAddr] = useState<AddressValue>({
    zip: data.receiver.zip,
    address: data.receiver.address,
    detail: data.receiver.detail,
  })
  const [pay, setPay] = useState<string | null>("bill")
  const [first, setFirst] = useState(data.outcome)
  const placedId = useRef<string | null>(null)
  const save = useSave<Record<string, unknown>>({
    failed: c.failed,
    send: async (body, key) => {
      const r = await post<PlacedOrder>("/orders", body, key, state)
      if (r.ok) placedId.current = r.data.id
      return toSave(r)
    },
    onReject: (p) => p.code === "INVALID",
  })
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFirst(undefined)
    save.run(
      form.current,
      (errs) => {
        const f = new FormData(form.current!)
        const name = String(f.get("name") ?? "").trim()
        const phone = String(f.get("phone") ?? "").trim()
        if (!name) errs.name = c.errors.name
        if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(phone))
          errs.phone = c.errors.phone
        if (!addr.detail.trim()) errs.detail = c.errors.detail
        if (!pay) errs.pay = c.errors.pay
        return { receiver: { name, phone, ...addr }, pay, total: data.total }
      },
      () => {
        const id = placedId.current
        guard.leave(() => router.replace(`/screens/checkout/done?id=${id}`))
      }
    )
  }
  const notice =
    first?.kind === "reject"
      ? {
          tone: "danger" as const,
          title: first.problem.title,
          text: first.problem.detail,
        }
      : first?.kind === "warn"
        ? {
            tone: "warning" as const,
            title: first.warning.title,
            text: first.warning.detail,
          }
        : save.result
  const goods = data.lines.reduce((a, l) => a + l.qty * l.price, 0)
  const summary = (
    <SummaryPanel
      title={c.summary}
      headingLevel={2}
      data-testid="summary"
      footer={
        <Button
          type="submit"
          fullWidth
          isPending={save.isPending}
          data-testid="order"
        >
          {c.submit}
        </Button>
      }
    >
      <TotalsList
        items={[
          ...data.lines.map((l) => ({
            key: l.id,
            label: `${l.name} × ${l.qty}`,
            value: won(l.qty * l.price),
          })),
          { key: "goods", label: c.goods, value: won(goods) },
          {
            key: "ship",
            label: c.shipping,
            value: data.shipping ? won(data.shipping) : c.free,
          },
        ]}
        total={{ label: c.total, value: won(data.total) }}
      />
    </SummaryPanel>
  )
  const body = (
    <div className="flex min-w-0 flex-col gap-(--kui-sec)">
      <Panel title={c.receiver} headingLevel={2} data-testid="receiver">
        <Field
          label={c.name}
          name="name"
          defaultValue={data.receiver.name}
          isRequired
          isPending={save.isPending}
          errorMessage={save.errors.name}
        />
        <Field
          label={c.phone}
          name="phone"
          type="tel"
          description={c.phoneHelp}
          defaultValue={data.receiver.phone}
          isRequired
          isPending={save.isPending}
          errorMessage={save.errors.phone}
        />
        <AddressFields
          value={addr}
          onChange={(v) => {
            setAddr(v)
            guard.mark()
          }}
          postcode={POSTCODE}
          names={{ zip: "zip", address: "address", detail: "detail" }}
          errors={{ detail: save.errors.detail }}
          isRequired
          isPending={save.isPending}
        />
      </Panel>
      <Panel title={c.pay} headingLevel={2} data-testid="pay">
        <ChoiceCard
          label={c.pay}
          name="pay"
          options={c.payOptions}
          value={pay}
          onChange={(v) => {
            setPay(v)
            guard.mark()
          }}
          isRequired
          errorMessage={save.errors.pay}
          isPending={save.isPending}
        />
      </Panel>
    </div>
  )
  return (
    <form
      ref={form}
      onInput={guard.onInput}
      method="dialog"
      noValidate
      aria-labelledby="checkout-title"
      onSubmit={submit}
      className={`flex min-w-0 flex-col gap-(--kui-sec) ${layout === "one" ? "mx-auto w-full max-w-[560px]" : ""}`}
    >
      <h1
        id="checkout-title"
        className="m-0 text-(length:--kui-t) leading-(--kui-t-lh) font-bold"
      >
        {c.title}
      </h1>
      {notice && (
        <Alert
          tone={notice.tone}
          live={notice.tone === "danger" ? "alert" : "status"}
          title={notice.title}
          description={notice.text}
        />
      )}
      {layout === "one" ? (
        <>
          {body}
          {summary}
        </>
      ) : (
        <Split layout="aside" asideWidth={320}>
          {body}
          {summary}
        </Split>
      )}
    </form>
  )
}
