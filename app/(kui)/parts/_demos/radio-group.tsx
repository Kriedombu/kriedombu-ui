"use client"

import { useState } from "react"
import { Button, RadioGroup } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EchoForm } from "./_echo-form"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const PROOF = [
  { value: "tax", label: "세금계산서", help: "사업자등록번호로 발행합니다." },
  { value: "cash", label: "현금영수증", help: "휴대폰 번호로 발행합니다." },
]
const SHIP = [
  { value: "parcel", label: "택배" },
  { value: "quick", label: "퀵", isDisabled: true },
  { value: "pickup", label: "직접 수령" },
]

type Lock = { isReadOnly?: boolean; isPending?: boolean; isDisabled?: boolean }
/** 하이드레이션 전에 눌러도 바뀌지 않아야 하는 칸 — 마감(읽기 전용 · 저장 중) · 비활성 그룹 · 막힌 보기(퀵) */
const LOCKED: [string, string, Lock][] = [
  ["early-ro", "읽기 전용", { isReadOnly: true }],
  ["early-pend", "저장 중", { isPending: true }],
  ["early-dis", "비활성 그룹", { isDisabled: true }],
  ["early-opt", "막힌 보기", {}],
]

function EarlyLocked({
  id,
  label,
  ...lock
}: Lock & { id: string; label: string }) {
  const [s, setS] = useState({ v: "parcel" as string | null, n: 0 })
  return (
    <>
      <RadioGroup
        data-testid={id}
        label={label}
        name={id}
        options={SHIP}
        value={s.v}
        onChange={(v) => setS((x) => ({ v, n: x.n + 1 }))}
        {...lock}
      />
      <TestOut data-testid={`${id}-out`}>{`${s.v}|${s.n}`}</TestOut>
    </>
  )
}

export default function RadioGroupDemo() {
  const [early, setEarly] = useState({ v: null as string | null, n: 0 })
  const [v, setV] = useState<string | null>(null)
  const [n, setN] = useState(0)
  const [proof, setProof] = useState<string | null>(null)
  const [err, setErr] = useState(false)
  return (
    <>
      <Section id="early" title="하이드레이션 전에 누른 값(05 20-5)">
        <div className="demo-col">
          <RadioGroup
            data-testid="early"
            label="배송 방법(제어됨)"
            name="early"
            options={SHIP}
            value={early.v}
            onChange={(v) => setEarly((x) => ({ v, n: x.n + 1 }))}
          />
          <TestOut data-testid="early-out">{`${early.v}|${early.n}`}</TestOut>
          <RadioGroup
            data-testid="early-u"
            label="배송 방법(조절 안 됨)"
            name="early-u"
            options={SHIP}
          />
        </div>
      </Section>
      <Section id="base" title="아무것도 선택하지 않음에서 시작">
        <RadioGroup
          data-testid="base"
          label="배송 방법"
          options={SHIP}
          value={v}
          onChange={(x) => {
            setV(x)
            setN((c) => c + 1)
          }}
        />
        <div className="demo-row">
          <TestOut data-testid="base-value">{v ?? "없음"}</TestOut>
          <TestOut data-testid="base-count">{n}</TestOut>
        </div>
      </Section>
      <Section id="required" title="필수 · 거절 · 두 열">
        <form
          noValidate
          className="demo-col"
          data-testid="req-form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setErr(!proof)
            if (!proof) requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <RadioGroup
            data-testid="req"
            label="증빙"
            isRequired
            columns={2}
            options={PROOF}
            value={proof}
            onChange={(x) => {
              setProof(x)
              setErr(false)
            }}
            description="나중에 바꿀 수 있습니다."
            errorMessage={err && "증빙을 선택해 주십시오."}
          />
          <div className="demo-row">
            <Button type="submit">저장</Button>
          </div>
        </form>
        {/* 컨테이너가 아닌 부모 — 컴포넌트가 제 너비를 스스로 측정한다 */}
        <div style={{ maxWidth: 500 }}>
          <RadioGroup
            data-testid="plain"
            label="좁은 부모"
            columns={2}
            options={PROOF}
          />
        </div>
        <div className="demo-scroll" data-scroll-x="">
          <div className="demo-box" style={{ width: 639 }}>
            <RadioGroup
              data-testid="w639"
              label="639"
              columns={2}
              options={PROOF}
            />
          </div>
          <div className="demo-box" style={{ width: 640 }}>
            <RadioGroup
              data-testid="w640"
              label="640"
              columns={2}
              options={PROOF}
            />
          </div>
        </div>
      </Section>
      <Section id="flow" title="가로">
        <RadioGroup
          data-testid="flow"
          label="단위"
          orientation="horizontal"
          defaultValue="a"
          options={[
            { value: "a", label: "낱개" },
            { value: "b", label: "묶음" },
            { value: "c", label: "상자" },
            { value: "d", label: "파렛트(한 번에 40상자)" },
          ]}
        />
      </Section>
      <Section id="states" title="읽기 전용 · 저장 중 · 비활성 · 주의 · 빈 값">
        <div className="demo-col">
          <RadioGroup
            data-testid="ro"
            label="읽기 전용"
            isReadOnly
            defaultValue="tax"
            options={PROOF}
          />
          <RadioGroup
            data-testid="pend"
            label="저장 중"
            isPending
            defaultValue="tax"
            options={PROOF}
          />
          <RadioGroup
            data-testid="dis"
            label="비활성"
            isDisabled
            description="관리자만 바꿉니다."
            defaultValue="tax"
            options={PROOF}
          />
          <RadioGroup
            label="주의"
            warningMessage="다음 달부터 적용됩니다."
            defaultValue="tax"
            options={PROOF}
          />
          <RadioGroup
            label="켜진 오류"
            errorMessage="쓸 수 없는 증빙입니다."
            defaultValue="cash"
            options={PROOF}
          />
          <RadioGroup data-testid="none" label="보기 없음" options={[]} />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <RadioGroup
          label={KO60}
          columns={2}
          errorMessage={EN60}
          options={[
            { value: "a", label: KO60, help: EN60 },
            { value: "b", label: EN60, help: KO60 },
          ]}
        />
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <RadioGroup
            data-testid="f"
            label="증빙"
            name="proof"
            defaultValue="cash"
            options={PROOF}
          />
          <RadioGroup
            data-testid="f-null"
            label="배송 방법"
            name="ship"
            options={SHIP}
          />
        </EchoForm>
        <EchoForm id="echo-action" isAction>
          <RadioGroup
            label="증빙(폼 동작)"
            name="proof"
            defaultValue="tax"
            options={PROOF}
          />
        </EchoForm>
      </Section>
      <Section
        id="early-lock"
        title="하이드레이션 전에 누른 값 — 마감 · 비활성(05 20-5)"
      >
        <div className="demo-col">
          {LOCKED.map(([id, label, lock]) => (
            <EarlyLocked key={id} id={id} label={label} {...lock} />
          ))}
        </div>
      </Section>
    </>
  )
}
