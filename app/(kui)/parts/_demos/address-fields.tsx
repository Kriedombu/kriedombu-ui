"use client"

import { useRef, useState } from "react"
import {
  AddressFields,
  Button,
  type AddressValue,
  type Postcode,
} from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const LIST = [
  ["13529", "경기도 성남시 분당구 판교로 1"],
  ["04524", "서울특별시 중구 세종대로 2 (가상빌딩)"],
] as const

/** 앱의 우편번호 다이얼로그를 흉내 낸 것 — 열리는 데 0.3초 */
function usePostcode({ fails = false } = {}) {
  const [session, setSession] = useState<{
    done: (zip: string, address: string) => void
    closed: () => void
  } | null>(null)
  const [opens, setOpens] = useState(0)
  const [preloads, setPreloads] = useState(0)
  const past = useRef<((zip: string, address: string) => void)[]>([])
  const postcode: Postcode = {
    preload: () => setPreloads((n) => n + 1),
    open: async (done, closed) => {
      setOpens((n) => n + 1)
      await new Promise((r) => setTimeout(r, 300))
      if (fails) throw new Error("load")
      past.current.push(done)
      setSession({ done, closed })
    },
  }
  const node = session && (
    <div
      role="dialog"
      aria-label="우편번호 검색"
      data-testid="dialog"
      style={{
        position: "fixed",
        inset: "20% 20px auto",
        zIndex: 60,
        padding: 16,
        border: "1px solid var(--border)",
        background: "var(--overlay)",
        display: "grid",
        gap: 8,
      }}
    >
      {LIST.map(([zip, address]) => (
        <Button
          key={zip}
          variant="outline"
          data-testid={`pick-${zip}`}
          onPress={() => {
            session.done(zip, address)
            // 다이얼로그는 조금 뒤에 사라진다
            setTimeout(() => setSession(null), 150)
          }}
        >
          {address}
        </Button>
      ))}
      <Button
        variant="ghost"
        data-testid="dismiss"
        onPress={() => {
          session.closed()
          setSession(null)
        }}
      >
        닫기
      </Button>
      <Button
        variant="ghost"
        data-testid="late"
        onPress={() => past.current[0]?.("99999", "늦게 온 옛 주소")}
      >
        늦은 답
      </Button>
    </div>
  )
  return { postcode, node, opens, preloads }
}

function Case({
  id,
  fails,
  init = { zip: "", address: "", detail: "" },
  ...p
}: {
  id: string
  fails?: boolean
  init?: AddressValue
} & Partial<React.ComponentProps<typeof AddressFields>>) {
  const [v, setV] = useState(init)
  const pc = usePostcode({ fails })
  return (
    <div className="demo-col" style={{ maxWidth: 448, minWidth: 0 }}>
      <AddressFields
        data-testid={id}
        {...p}
        value={v}
        onChange={setV}
        postcode={pc.postcode}
      />
      {pc.node}
      <TestOut data-testid={`${id}-out`}>{JSON.stringify(v)}</TestOut>
      <TestOut data-testid={`${id}-opens`}>{pc.opens}</TestOut>
      <TestOut data-testid={`${id}-preloads`}>{pc.preloads}</TestOut>
    </div>
  )
}

const FILLED = {
  zip: "13529",
  address: "경기도 성남시 분당구 판교로 1",
  detail: "302호",
}

export default function AddressFieldsDemo() {
  const [errors, setErrors] = useState<{ zip?: string; address?: string }>({})
  const [sent, setSent] = useState<string[]>([])
  const [failSent, setFailSent] = useState<string[]>([])
  return (
    <>
      <Section
        id="basic"
        title="배송지"
        note="실제 주소 찾기 다이얼로그는 앱이 넣습니다(패키지는 우편번호 서비스를 호출하지 않습니다) — 이 데모의 다이얼로그는 흉내 낸 것입니다."
      >
        <form
          noValidate
          aria-label="배송지"
          data-testid="form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const d = new FormData(form)
            const x: typeof errors = {}
            if (!/^\d{5}$/.test(String(d.get("zip"))))
              x.zip =
                "「우편번호 검색」으로 우편번호를 넣어 주십시오(숫자 5자리)."
            if (!d.get("address")) x.address = "주소를 입력해 주십시오"
            setErrors(x)
            requestAnimationFrame(() => {
              if (!focusFirstError(form))
                setSent((s) => [...s, [...d.values()].join(",")])
            })
          }}
        >
          <Case id="a" errors={errors} />
          <Button type="submit" data-testid="save">
            저장
          </Button>
        </form>
        <TestOut data-testid="sent">{sent.join("|")}</TestOut>
      </Section>
      <Section id="company" title="회사 주소">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSent((s) => [
              ...s,
              String(new FormData(e.currentTarget).get("bizAddress")),
            ])
          }}
        >
          <Case
            id="company"
            addressOpensSearch={false}
            addressLabel="사업장 주소"
            names={{
              zip: "bizZip",
              address: "bizAddress",
              detail: "bizDetail",
            }}
            init={FILLED}
          />
          <Button type="submit" variant="outline" data-testid="company-save">
            저장
          </Button>
        </form>
      </Section>
      <Section id="failed" title="불러오지 못함 — 직접 적음">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            setFailSent((s) => [
              ...s,
              [...new FormData(e.currentTarget).values()].join(","),
            ])
          }}
        >
          <Case
            id="fails"
            fails
            names={{ zip: "fz", address: "fa", detail: "fd" }}
          />
          <Button type="submit" variant="outline" data-testid="fails-save">
            저장
          </Button>
        </form>
        <TestOut data-testid="fails-sent">{failSent.join("|")}</TestOut>
      </Section>
      <Section id="states" title="상태">
        <div className="demo-col">
          <Case
            id="s-error"
            errors={{
              zip: "「우편번호 검색」으로 우편번호를 넣어 주십시오(숫자 5자리).",
              address: "주소를 입력해 주십시오",
              detail: "상세 주소가 너무 깁니다.",
            }}
          />
          <Case id="s-filled" init={FILLED} />
          <Case id="s-optional" isRequired={false} />
          <Case id="s-disabled" init={FILLED} isDisabled />
          <Case id="s-readonly" init={FILLED} isReadOnly />
          <Case id="s-pending" init={FILLED} isPending />
        </div>
      </Section>
      <Section id="width" title="너비 · 긴 글">
        <div className="demo-scroll" data-scroll-x="">
          {[260, 261, 320, 421].map((w) => (
            <div key={w} style={{ width: w }}>
              <Case id={`w-${w}`} fails={w === 320 || w === 421} />
            </div>
          ))}
        </div>
        <Case
          id="long"
          init={{ zip: "13529", address: KO60, detail: EN60 }}
          errors={{ zip: `${KO60} ${KO60}` }}
        />
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <Case id="early" />
      </Section>
    </>
  )
}
