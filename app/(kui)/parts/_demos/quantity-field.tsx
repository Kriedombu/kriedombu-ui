"use client"

import { useState } from "react"
import { Button, QuantityField } from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const KEEP = "담은 수량은 그대로 둡니다. 삭제하려면 「품목 삭제」를 누르십시오."

function Case({
  id,
  init,
  ...p
}: {
  id: string
  init: number
} & Partial<React.ComponentProps<typeof QuantityField>>) {
  const [v, setV] = useState(init)
  const [log, setLog] = useState<number[]>([])
  return (
    <div className="demo-col" style={{ justifyItems: "start" }}>
      <QuantityField
        data-testid={id}
        itemName={`상품 ${id}`}
        {...p}
        value={v}
        onChange={(n) => {
          setV(n)
          setLog((l) => [...l, n])
        }}
      />
      <TestOut data-testid={`${id}-log`}>{log.join("|")}</TestOut>
    </div>
  )
}

export default function QuantityFieldDemo() {
  const [sent, setSent] = useState(0)
  const [empties, setEmpties] = useState<string[]>([])
  const [saved, setSaved] = useState(5)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [early, setEarly] = useState(NaN)
  const [earlyCalls, setEarlyCalls] = useState(0)
  return (
    <>
      <Section id="basic" title="최소 · 단위">
        <form
          noValidate
          className="demo-row"
          style={{ alignItems: "start" }}
          data-testid="form"
          onSubmit={(e) => {
            e.preventDefault()
            setSent((n) => n + 1)
          }}
        >
          <Case
            id="ten"
            init={10}
            minValue={10}
            step={5}
            hint
            itemName="제주 감귤"
            name="qty"
          />
          <Case id="five" init={10} minValue={5} step={5} hint />
          <Case id="offset" init={1} minValue={1} step={5} hint />
          <Case id="range" init={10} minValue={5} step={5} maxValue={23} />
          <Case id="none" init={NaN} minValue={10} step={5} />
          <Case
            id="plain"
            init={2}
            itemName={undefined}
            label="수량"
            showLabel
          />
          <button type="submit" hidden />
        </form>
        <TestOut data-testid="sent">{sent}</TestOut>
      </Section>
      <Section
        id="sample"
        title="시안 짝(스크린샷 비교 — 시안 16r과 같은 내용)"
      >
        <div className="demo-row" style={{ alignItems: "start" }}>
          <Case
            id="q-min"
            init={2}
            minValue={2}
            step={1}
            itemName="이중골 택배 박스 A-12"
            hint={
              <>
                최소 {2}묶음 · {1}묶음 단위
              </>
            }
          />
          <Case
            id="q-step"
            init={10}
            minValue={5}
            step={5}
            itemName="불투명 폴리 봉투(대)"
            hint={
              <>
                최소 {5}묶음 · {5}묶음 단위
              </>
            }
          />
        </div>
      </Section>
      <Section id="odd" title="단위에 어긋난 저장된 값">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <Case id="odd" init={12} minValue={5} step={5} />
          <Case id="low" init={3} minValue={5} step={5} />
        </div>
      </Section>
      <Section id="empty" title="비우고 떠남">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <Case
            id="empty"
            init={10}
            minValue={5}
            step={5}
            onEmpty={(had) => {
              setEmpties((e) => [...e, String(had)])
              return had ? KEEP : null
            }}
          />
          <Case
            id="empty-none"
            init={NaN}
            onEmpty={(had) => {
              setEmpties((e) => [...e, String(had)])
              return had ? KEEP : null
            }}
          />
          <TestOut data-testid="empties">{empties.join("|")}</TestOut>
        </div>
      </Section>
      <Section id="digits" title="자리 수">
        <div className="demo-row" style={{ alignItems: "start" }}>
          {[1, 250, 1000, 10000, 100000].map((n) => (
            <Case key={n} id={`d-${n}`} init={n} />
          ))}
        </div>
      </Section>
      <Section id="states" title="상태">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <Case id="s-plain" init={5} />
          <Case id="s-invalid" init={5} errorMessage="재고보다 많습니다." />
          <Case id="s-readonly" init={5} isReadOnly />
          <Case id="s-disabled" init={5} isDisabled />
          <Case id="s-out" init={NaN} isDisabled placeholder="재고 없음" hint />
          <Case id="s-pending" init={5} isPending />
          <Case
            id="s-invalid-readonly"
            init={5}
            isReadOnly
            errorMessage="오류 글입니다."
          />
          <Case
            id="s-disabled-invalid"
            init={5}
            isDisabled
            errorMessage="오류 글입니다."
          />
          <QuantityField
            data-testid="uncontrolled"
            itemName="조절 안 됨"
            defaultValue={3}
          />
        </div>
      </Section>
      <Section id="save" title="저장하는 동안 · 거절">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <QuantityField
            data-testid="save"
            itemName="저장하는 상품"
            value={saved}
            isPending={busy}
            errorMessage={error || undefined}
            onChange={(v) => {
              setBusy(true)
              setError("")
              setTimeout(() => {
                setBusy(false)
                if (v > 8) setError("재고보다 많습니다.")
                else setSaved(v)
              }, 500)
            }}
          />
          <TestOut data-testid="saved">{saved}</TestOut>
        </div>
      </Section>
      <Section id="card" title="카드에서 꽉 참 · 긴 이름">
        <div style={{ maxWidth: 240 }}>
          <Case id="full" init={5} fullWidth itemName={KO60} hint />
        </div>
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <QuantityField
          data-testid="early"
          itemName="하이드레이션 전"
          value={early}
          minValue={5}
          step={5}
          onChange={(v) => {
            setEarly(v)
            setEarlyCalls((n) => n + 1)
          }}
        />
        <TestOut data-testid="early-out">{`${early}|${earlyCalls}`}</TestOut>
        <div style={{ height: 600 }} />
        {/* 화면 아래에 걸친 필드 — 터치 때 밀리지 않는지 */}
        <div data-testid="edge-row">
          <Case id="edge" init={5} />
        </div>
        <Button variant="outline">아래 버튼</Button>
        <div style={{ height: 900 }} />
      </Section>
    </>
  )
}
