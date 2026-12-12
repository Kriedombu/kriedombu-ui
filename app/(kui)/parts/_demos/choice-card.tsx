"use client"

import { useState } from "react"
import { Bell, CreditCard, Truck, Wallet } from "lucide-react"
import { Button, ChoiceCard } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EchoForm } from "./_echo-form"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const PAY = [
  {
    value: "month",
    title: "월말 청구",
    description: "이번 달 한도에서 차감합니다.",
    icon: <Wallet />,
  },
  {
    value: "card",
    title: "카드 결제",
    description: "지금 바로 결제합니다.",
    icon: <CreditCard />,
  },
]
const BLOCKED = [
  ...PAY,
  {
    value: "credit",
    title: "외상",
    description: "한 달 뒤에 결제합니다.",
    icon: <CreditCard />,
    isDisabled: true,
    disabledReason: "10만 원부터 쓸 수 있습니다",
  },
  {
    value: "point",
    title: "적립금",
    description: "이유를 적지 않은 비활성입니다.",
    isDisabled: true,
  },
]
const EVENTS = [
  {
    value: "order",
    title: "주문 상태",
    description: "바뀔 때마다 알립니다.",
    icon: <Truck />,
  },
  {
    value: "price",
    title: "단가 변경",
    description: "단가표가 바뀌면 알립니다.",
    icon: <Bell />,
  },
  {
    value: "sms",
    title: "문자",
    isDisabled: true,
    disabledReason: "휴대폰 번호를 먼저 등록해 주십시오",
  },
]

type Lock = { isReadOnly?: boolean; isPending?: boolean; isDisabled?: boolean }
/** 하이드레이션 전에 눌러도 바뀌지 않아야 하는 카드 — 마감(읽기 전용 · 저장 중) · 비활성 그룹 · 비활성 낱개(적립금) · 막힌 보기(외상 — 이유) */
const LOCKED: [string, string, Lock][] = [
  ["ro", "읽기 전용", { isReadOnly: true }],
  ["pend", "저장 중", { isPending: true }],
  ["dis", "비활성 그룹", { isDisabled: true }],
  ["opt", "비활성 낱개", {}],
  ["blk", "막힌 보기", {}],
]

function EarlyOne({
  id,
  label,
  ...lock
}: Lock & { id: string; label: string }) {
  const [s, setS] = useState({ v: "month" as string | null, n: 0 })
  return (
    <>
      <ChoiceCard
        data-testid={id}
        label={label}
        name={id}
        options={BLOCKED}
        value={s.v}
        onChange={(v) => setS((x) => ({ v, n: x.n + 1 }))}
        {...lock}
      />
      <TestOut data-testid={`${id}-out`}>{`${s.v}|${s.n}`}</TestOut>
    </>
  )
}

function EarlyMany({
  id,
  label,
  ...lock
}: Lock & { id: string; label: string }) {
  const [s, setS] = useState({ v: ["month"] as string[], n: 0 })
  return (
    <>
      <ChoiceCard
        type="multiple"
        data-testid={id}
        label={label}
        name={id}
        options={BLOCKED}
        value={s.v}
        onChange={(v) => setS((x) => ({ v, n: x.n + 1 }))}
        {...lock}
      />
      <TestOut data-testid={`${id}-out`}>{`${s.v.join(",")}|${s.n}`}</TestOut>
    </>
  )
}

export default function ChoiceCardDemo() {
  const [early, setEarly] = useState({ v: null as string | null, n: 0 })
  const [earlyM, setEarlyM] = useState({ v: [] as string[], n: 0 })
  const [pay, setPay] = useState<string | null>("month")
  const [n, setN] = useState(0)
  const [ev, setEv] = useState<string[]>([])
  const [must, setMust] = useState<string | null>(null)
  const [err, setErr] = useState(false)
  return (
    <>
      <Section id="early" title="하이드레이션 전에 누른 값(05 20-5)">
        <div className="demo-col">
          <ChoiceCard
            data-testid="early"
            label="결제 방법(제어됨)"
            name="early"
            options={PAY}
            value={early.v}
            onChange={(v) => setEarly((x) => ({ v, n: x.n + 1 }))}
          />
          <TestOut data-testid="early-out">{`${early.v}|${early.n}`}</TestOut>
          <ChoiceCard
            data-testid="early-u"
            label="결제 방법(조절 안 됨)"
            name="early-u"
            options={PAY}
          />
          <ChoiceCard
            type="multiple"
            data-testid="early-m"
            label="결제 방법 여럿(제어됨)"
            name="early-m"
            options={PAY}
            value={earlyM.v}
            onChange={(v) => setEarlyM((x) => ({ v, n: x.n + 1 }))}
          />
          <TestOut data-testid="early-m-out">{`${earlyM.v.join(",")}|${earlyM.n}`}</TestOut>
          <ChoiceCard
            type="multiple"
            data-testid="early-mu"
            label="결제 방법 여럿(조절 안 됨)"
            name="early-mu"
            options={PAY}
          />
        </div>
      </Section>
      <Section id="one" title="하나 — 막힌 항목의 이유">
        <ChoiceCard
          data-testid="one"
          label="결제 방법"
          options={BLOCKED}
          value={pay}
          onChange={(v) => {
            setPay(v)
            setN((c) => c + 1)
          }}
        />
        <div className="demo-row">
          <TestOut data-testid="one-value">{pay}</TestOut>
          <TestOut data-testid="one-count">{n}</TestOut>
        </div>
      </Section>
      <Section id="many" title="여러 개">
        <ChoiceCard
          data-testid="many"
          type="multiple"
          label="받을 알림"
          options={EVENTS}
          value={ev}
          onChange={setEv}
        />
        <TestOut data-testid="many-value">{ev.join(",")}</TestOut>
      </Section>
      <Section id="required" title="필수 · 거절">
        <form
          noValidate
          className="demo-col"
          data-testid="req-form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setErr(!must)
            if (!must) requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <ChoiceCard
            data-testid="req"
            label="증빙"
            isRequired
            options={[
              {
                value: "none",
                title: "발행하지 않음",
                isDisabled: true,
                disabledReason: "사업자 회원은 증빙이 필요합니다",
              },
              { value: "tax", title: "세금계산서" },
              { value: "cash", title: "현금영수증" },
            ]}
            value={must}
            onChange={(v) => {
              setMust(v)
              setErr(false)
            }}
            description="나중에 바꿀 수 있습니다."
            errorMessage={err && "증빙을 선택해 주십시오."}
          />
          <div className="demo-row">
            <Button type="submit">저장</Button>
          </div>
        </form>
      </Section>
      <Section id="states" title="읽기 전용 · 저장 중 · 비활성 · 주의 · 빈 값">
        <div className="demo-col">
          <ChoiceCard
            data-testid="ro"
            label="읽기 전용"
            isReadOnly
            defaultValue="month"
            options={PAY}
          />
          <ChoiceCard
            data-testid="ro-many"
            type="multiple"
            label="여러 개 읽기 전용"
            isReadOnly
            defaultValue={["order"]}
            options={EVENTS.slice(0, 2)}
          />
          <ChoiceCard
            label="저장 중"
            isPending
            defaultValue="month"
            options={PAY}
          />
          <ChoiceCard
            data-testid="dis"
            label="비활성"
            isDisabled
            description="관리자만 바꿉니다."
            defaultValue="month"
            options={PAY}
          />
          <ChoiceCard
            label="주의"
            warningMessage="한도를 넘을 수 있습니다."
            defaultValue="month"
            options={PAY}
          />
          <ChoiceCard
            label="켜진 오류"
            errorMessage="쓸 수 없는 방법입니다."
            defaultValue="card"
            options={PAY}
          />
          <ChoiceCard data-testid="none" label="보기 없음" options={[]} />
        </div>
      </Section>
      <Section id="width" title="너비마다 열 — 최소 240 · 사이 16">
        <div className="demo-scroll" data-scroll-x="">
          {[495, 496, 751, 752].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <ChoiceCard
                data-testid={`w${w}`}
                label={String(w)}
                options={BLOCKED.slice(0, 3)}
              />
            </div>
          ))}
        </div>
        <ChoiceCard
          data-testid="alone"
          label="보기 하나"
          options={[{ value: "a", title: "제목만" }]}
        />
      </Section>
      <Section id="columns" title="열 수 — 1 · 2(640부터 둘)">
        <div className="demo-scroll" data-scroll-x="">
          {(
            [
              [1, 752],
              [2, 639],
              [2, 640],
            ] as const
          ).map(([c, w]) => (
            <div key={`${c}-${w}`} className="demo-box" style={{ width: w }}>
              <ChoiceCard
                data-testid={`c${c}-${w}`}
                label={`columns={${c}} · ${w}`}
                columns={c}
                options={BLOCKED.slice(0, 3)}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <ChoiceCard
          data-testid="long"
          label={KO60}
          defaultValue="a"
          options={[
            {
              value: "a",
              title: KO60,
              description: KO60,
              icon: <Truck />,
            },
            {
              value: "b",
              title: EN60,
              description: EN60,
              isDisabled: true,
              disabledReason: EN60,
            },
          ]}
        />
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <ChoiceCard
            data-testid="f"
            label="결제 방법"
            name="pay"
            defaultValue="card"
            options={PAY}
          />
          <ChoiceCard
            type="multiple"
            label="받을 알림"
            name="event"
            defaultValue={["order", "price"]}
            options={EVENTS}
          />
        </EchoForm>
      </Section>
      <Section
        id="early-lock"
        title="하이드레이션 전에 누른 값 — 마감 · 비활성(05 20-5)"
      >
        <div className="demo-col">
          {LOCKED.map(([id, label, lock]) => (
            <EarlyOne
              key={id}
              id={`early-${id}`}
              label={`${label}(하나)`}
              {...lock}
            />
          ))}
          {LOCKED.map(([id, label, lock]) => (
            <EarlyMany
              key={id}
              id={`early-m-${id}`}
              label={`${label}(여럿)`}
              {...lock}
            />
          ))}
        </div>
      </Section>
    </>
  )
}
