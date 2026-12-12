"use client"

import { useRef, useState } from "react"
import { AmountInput, Button, FormSection } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS, ST } from "./_cols"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const STATES = [
  ["plain", {}],
  ["invalid", { errorMessage: "재고보다 많습니다." }],
  ["warning", { warningMessage: "원문에서 근거를 찾지 못했습니다" }],
  ["readonly", { isReadOnly: true }],
  ["disabled", { isDisabled: true }],
  ["pending", { isPending: true }],
  [
    "invalid-warning",
    { errorMessage: "오류 글입니다.", warningMessage: "주의 글입니다." },
  ],
  ["invalid-readonly", { errorMessage: "오류 글입니다.", isReadOnly: true }],
  ["warning-readonly", { warningMessage: "주의 글입니다.", isReadOnly: true }],
  ["disabled-invalid", { errorMessage: "오류 글입니다.", isDisabled: true }],
] as const

const text = (v: number | null) =>
  v === null ? "null" : Number.isNaN(v) ? "NaN" : String(v)

/** 데모 앱의 규칙 — 공급 단가는 100원 이상(컴포넌트 밖의 검사: 앱이 errorMessage로 전달한다) */
const MIN_PRICE = 100
const PRICE_ERROR = "공급 단가는 100원 이상이어야 합니다."
const belowMin = (v: number | null) =>
  v !== null && !Number.isNaN(v) && v < MIN_PRICE

export default function AmountInputDemo() {
  const [price, setPrice] = useState<number | null>(null)
  // 앱이 검사한 뒤인지 — 떠날 때 · 저장할 때 검사하고, 100 이상으로 고치면 바로 거둔다(늦게 알리고 일찍 거둠)
  const [checked, setChecked] = useState(false)
  const priceRef = useRef<HTMLInputElement>(null)
  const [log, setLog] = useState<string[]>([])
  const [stock, setStock] = useState<number | null>(5000)
  const [abv, setAbv] = useState<number | null>(13.5)
  const [plain, setPlain] = useState<number | null>(null)
  const [early, setEarly] = useState<number | null>(null)
  const [calls, setCalls] = useState(0)
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState<string[]>([])
  return (
    <>
      <Section
        id="basic"
        title="금액"
        note="데모 앱의 규칙: 공급 단가는 100원 이상 — 100 미만이면 필드를 떠날 때(또는 저장할 때) 앱의 검사 글 「공급 단가는 100원 이상이어야 합니다.」가 필드 아래에 뜨고, 100 이상으로 고치면 바로 사라짐. 치는 동안에는 친 글을 바꾸지 않음(「0001」도 그대로 — 치는 중에 필드의 글을 바꾸면 커서가 글 끝으로 튐). 필드를 떠날 때 앞자리 0을 지우고 쉼표를 넣음(「0001」 → 「1」)"
      >
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 448 }}
          data-testid="form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            if (focusFirstError(form)) return setSent((s) => [...s, "막음"])
            if (belowMin(price)) {
              setChecked(true)
              priceRef.current?.focus()
              return setSent((s) => [...s, "막음"])
            }
            setSent((s) => [...s, String(new FormData(form).get("price"))])
          }}
        >
          <AmountInput
            data-testid="price"
            label="공급 단가"
            unit="원"
            name="price"
            isRequired
            value={price}
            inputRef={priceRef}
            onChange={(v) => {
              setPrice(v)
              setLog((l) => [...l, text(v)])
              if (!belowMin(v)) setChecked(false)
            }}
            onBlur={() => setChecked(true)}
            errorMessage={checked && belowMin(price) ? PRICE_ERROR : undefined}
            description="100 이상 정수"
          />
          <div className="demo-row">
            <Button type="submit" data-testid="save">
              저장
            </Button>
            <Button
              variant="outline"
              data-testid="reset"
              onPress={() => {
                setPrice(null)
                setChecked(false)
              }}
            >
              초기화
            </Button>
          </div>
        </form>
        <TestOut data-testid="price-out">{text(price)}</TestOut>
        <TestOut data-testid="log">{log.join("|")}</TestOut>
        <TestOut data-testid="sent">{sent.join("|")}</TestOut>
      </Section>
      <Section id="outside" title="밖에서 값을 바꿈">
        <div style={{ maxWidth: 448 }} className="demo-col">
          <AmountInput
            data-testid="stock"
            label="재고"
            value={stock}
            onChange={setStock}
          />
          <div className="demo-row">
            <Button
              variant="outline"
              data-testid="set-98"
              onPress={() => setStock(980000)}
            >
              980,000 입력
            </Button>
            <Button
              variant="outline"
              data-testid="set-1000"
              onPress={() => setStock(1000)}
            >
              1,000 입력
            </Button>
          </div>
        </div>
      </Section>
      <Section id="decimal" title="소수 · 쉼표 없음 · 빈 값">
        <div style={COLS}>
          <AmountInput
            data-testid="abv"
            label="도수"
            unit="%"
            maxFractionDigits={2}
            description="소수 둘째 자리까지 적습니다."
            value={abv}
            onChange={setAbv}
          />
          <AmountInput
            data-testid="plain"
            label="쉼표 없음"
            groupOnBlur={false}
            value={plain}
            onChange={setPlain}
          />
          <AmountInput
            data-testid="three"
            label="세 자리까지"
            maxDigits={3}
            placeholder="비어 있음"
          />
        </div>
        <TestOut data-testid="abv-out">{text(abv)}</TestOut>
      </Section>
      <Section
        id="sample"
        title="시안 짝(스크린샷 비교 — 시안 15+ · 15r과 같은 내용)"
      >
        <div style={ST}>
          <FormSection requiredMark="optional">
            <AmountInput
              data-testid="v-decimal"
              label="도수"
              isOptional
              maxFractionDigits={2}
              defaultValue={13.5}
              description="소수 둘째 자리까지 적습니다."
            />
          </FormSection>
          <AmountInput
            data-testid="v-empty-invalid"
            label="재고"
            placeholder="비어 있음"
            errorMessage="0 이상의 숫자를 입력해 주십시오."
          />
        </div>
        <div style={{ maxWidth: 448 }}>
          <AmountInput
            data-testid="v-won"
            label="입금액"
            unit="원"
            isRequired
            defaultValue={1284500}
            description="0 이상 정수"
          />
        </div>
      </Section>
      <Section id="states" title="상태와 겹침">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <AmountInput
              key={id}
              data-testid={`s-${id}`}
              label={`칸 ${id}`}
              unit="원"
              defaultValue={1284500}
              {...p}
            />
          ))}
          <AmountInput
            data-testid="s-zero"
            label="0"
            unit="원"
            defaultValue={0}
          />
        </div>
      </Section>
      <Section id="open" title="열리며 포커스">
        <Button
          variant="outline"
          data-testid="open"
          onPress={() => setOpen(true)}
        >
          열기
        </Button>
        {open && (
          <AmountInput
            data-testid="auto"
            label="입금액"
            unit="원"
            autoFocus
            defaultValue={1000}
          />
        )}
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <AmountInput
          data-testid="early"
          label="수량"
          value={early}
          onChange={(v) => {
            setEarly(v)
            setCalls((n) => n + 1)
          }}
        />
        <TestOut data-testid="early-out">{`${text(early)}|${calls}`}</TestOut>
      </Section>
      <Section id="long" title="긴 글">
        <div style={COLS}>
          <AmountInput
            data-testid="long"
            label={KO60}
            unit="원"
            description={EN60}
          />
          <AmountInput
            data-testid="max"
            label="15자리"
            unit="원"
            defaultValue={999999999999999}
          />
        </div>
      </Section>
    </>
  )
}
