"use client"

import { useState } from "react"
import { Checkbox, CheckboxGroup, Button } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EchoForm } from "./_echo-form"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const EVENTS = [
  {
    value: "order",
    label: "주문 상태",
    help: "승인 · 출고 · 배송이 바뀔 때마다 보냅니다.",
  },
  { value: "price", label: "단가 변경", help: "단가표가 바뀌면 보냅니다." },
  { value: "quote", label: "견적 답변", help: "담당자가 답하면 보냅니다." },
  {
    value: "sms",
    label: "문자 알림",
    help: "휴대폰 번호를 먼저 등록해 주십시오.",
    isDisabled: true,
  },
]
const AGREES = ["이용 약관", "개인정보 처리방침", "광고 메일"]

type Lock = { isReadOnly?: boolean; isPending?: boolean; isDisabled?: boolean }
/** 하이드레이션 전에 눌러도 바뀌지 않아야 하는 체크박스 — 마감(읽기 전용 · 저장 중) · 비활성 낱개 */
const LOCKED_ONE: [string, string, Lock][] = [
  ["early-ro", "읽기 전용", { isReadOnly: true }],
  ["early-pend", "저장 중", { isPending: true }],
  ["early-dis", "비활성", { isDisabled: true }],
]
/** 그룹 — 마감 · 비활성 그룹 · 막힌 보기(문자 알림) */
const LOCKED_GROUP: [string, string, Lock, typeof EVENTS][] = [
  ["early-g-ro", "읽기 전용 그룹", { isReadOnly: true }, EVENTS.slice(0, 3)],
  ["early-g-pend", "저장 중 그룹", { isPending: true }, EVENTS.slice(0, 3)],
  ["early-g-dis", "비활성 그룹", { isDisabled: true }, EVENTS.slice(0, 3)],
  ["early-g-opt", "막힌 보기", {}, EVENTS],
]

function EarlyOne({
  id,
  label,
  ...lock
}: Lock & { id: string; label: string }) {
  const [s, setS] = useState({ on: false, n: 0 })
  return (
    <>
      <Checkbox
        data-testid={id}
        name={id}
        isSelected={s.on}
        onChange={(v) => setS((x) => ({ on: v, n: x.n + 1 }))}
        {...lock}
      >
        {label}
      </Checkbox>
      <TestOut data-testid={`${id}-out`}>{`${s.on}|${s.n}`}</TestOut>
    </>
  )
}

function EarlyGroup({
  id,
  label,
  options,
  ...lock
}: Lock & { id: string; label: string; options: typeof EVENTS }) {
  const [s, setS] = useState({ v: [] as string[], n: 0 })
  return (
    <>
      <CheckboxGroup
        data-testid={id}
        label={label}
        name={id}
        options={options}
        value={s.v}
        onChange={(v) => setS((x) => ({ v, n: x.n + 1 }))}
        {...lock}
      />
      <TestOut data-testid={`${id}-out`}>{`${s.v.join(",")}|${s.n}`}</TestOut>
    </>
  )
}

export default function CheckboxDemo() {
  const [n, setN] = useState(0)
  const [on, setOn] = useState(false)
  const [agreed, setAgreed] = useState([true, true, false])
  const [picked, setPicked] = useState<string[]>([])
  const [err, setErr] = useState(false)
  const [consent, setConsent] = useState(false)
  const [bad, setBad] = useState(false)
  const all = agreed.every(Boolean)
  const [early, setEarly] = useState({ on: false, n: 0 })
  const [earlyG, setEarlyG] = useState({ v: [] as string[], n: 0 })
  return (
    <>
      <Section id="one" title="하나">
        <div className="demo-col">
          <Checkbox
            data-testid="one"
            isSelected={on}
            onChange={(v) => {
              setOn(v)
              setN((c) => c + 1)
            }}
          >
            로그인 유지
          </Checkbox>
          <TestOut data-testid="one-count">{n}</TestOut>
          <Checkbox defaultSelected data-testid="uncontrolled">
            광고 메일을 받겠습니다(선택)
          </Checkbox>
          <Checkbox description="언제든 해지할 수 있습니다.">
            도움말이 있는 동의
          </Checkbox>
          <Checkbox warningMessage="다음 달부터 적용됩니다.">
            주의가 있는 동의
          </Checkbox>
        </div>
      </Section>
      <Section id="early" title="하이드레이션 전에 누른 값(05 20-5)">
        <div className="demo-col">
          <Checkbox
            data-testid="early"
            name="early"
            isSelected={early.on}
            onChange={(v) => setEarly((x) => ({ on: v, n: x.n + 1 }))}
          >
            로그인 유지(제어됨)
          </Checkbox>
          <TestOut data-testid="early-out">{`${early.on}|${early.n}`}</TestOut>
          <Checkbox data-testid="early-u" name="early-u">
            광고 메일(조절 안 됨)
          </Checkbox>
          <CheckboxGroup
            data-testid="early-g"
            label="받을 알림(제어됨)"
            name="early-g"
            options={EVENTS.slice(0, 3)}
            value={earlyG.v}
            onChange={(v) => setEarlyG((x) => ({ v, n: x.n + 1 }))}
          />
          <TestOut data-testid="early-g-value">{`${earlyG.v.join(",")}|${earlyG.n}`}</TestOut>
          <CheckboxGroup
            data-testid="early-gu"
            label="받을 알림(조절 안 됨)"
            name="early-gu"
            options={EVENTS.slice(0, 3)}
          />
        </div>
      </Section>
      <Section id="all" title="모두 동의 — 일부 켜짐">
        <div className="demo-col">
          <Checkbox
            data-testid="all"
            isSelected={all}
            isIndeterminate={!all && agreed.some(Boolean)}
            onChange={(v) => setAgreed(agreed.map(() => v))}
          >
            모두 동의합니다
          </Checkbox>
          {AGREES.map((t, i) => (
            <div key={t} className="demo-row">
              <Checkbox
                data-testid={`agree-${i}`}
                isSelected={agreed[i]}
                onChange={(v) =>
                  setAgreed(agreed.map((x, j) => (j === i ? v : x)))
                }
              >
                {t}에 동의합니다
              </Checkbox>
              <a href="#all" data-testid={`link-${i}`} data-inline-target="">
                {t} 보기
              </a>
            </div>
          ))}
        </div>
      </Section>
      <Section id="states" title="비활성 · 읽기 전용 · 저장 중 · 오류">
        <div className="demo-col">
          <Checkbox
            isDisabled
            data-testid="dis"
            description="관리자만 바꿉니다."
          >
            선택할 수 없음
          </Checkbox>
          <Checkbox isDisabled defaultSelected>
            선택한 채 선택할 수 없음
          </Checkbox>
          <Checkbox isReadOnly data-testid="ro">
            읽기 전용
          </Checkbox>
          <Checkbox isReadOnly defaultSelected data-testid="ro-on">
            켜진 읽기 전용
          </Checkbox>
          <Checkbox isPending defaultSelected data-testid="pend">
            저장 중
          </Checkbox>
          <Checkbox isInvalid data-testid="inv">
            오류
          </Checkbox>
          <Checkbox isInvalid defaultSelected>
            켜진 오류
          </Checkbox>
          <Checkbox isIndeterminate isInvalid>
            일부 켜진 오류
          </Checkbox>
        </div>
      </Section>
      <Section id="consent" title="필수 동의 — 긴 글 · 거절">
        <form
          noValidate
          className="demo-col"
          data-testid="consent-form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setBad(!consent)
            if (!consent) requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <Checkbox
            data-testid="consent"
            isRequired
            isSelected={consent}
            onChange={(v) => {
              setConsent(v)
              if (v) setBad(false)
            }}
            description="동의하지 않으면 신청할 수 없습니다."
            errorMessage={bad && "동의해 주십시오."}
          >
            개인정보 수집과 이용에 동의합니다. 접수일부터 1년 동안 보관하고
            기간이 지나면 자동으로 삭제합니다. 자세한 내용은 개인정보
            처리방침에서 볼 수 있습니다. (필수)
          </Checkbox>
          <div className="demo-row">
            <Button type="submit">신청</Button>
          </div>
        </form>
      </Section>
      <Section id="group" title="그룹 — 필수 · 거절 · 두 열">
        <form
          noValidate
          className="demo-col"
          data-testid="group-form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setErr(!picked.length)
            if (!picked.length)
              requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <CheckboxGroup
            data-testid="group"
            label="받을 알림"
            isRequired
            columns={2}
            options={EVENTS}
            value={picked}
            onChange={(v) => {
              setPicked(v)
              setErr(false)
            }}
            description="하나 이상 선택해 주십시오."
            errorMessage={err && "받을 알림을 하나 이상 선택해 주십시오."}
          />
          <TestOut data-testid="group-value">{picked.join(",")}</TestOut>
          <div className="demo-row">
            <Button type="submit">저장</Button>
          </div>
        </form>
        {/* 컨테이너가 아닌 부모 — 컴포넌트가 제 너비를 스스로 측정한다 */}
        <div style={{ maxWidth: 500 }}>
          <CheckboxGroup
            data-testid="plain"
            label="좁은 부모"
            columns={2}
            options={EVENTS}
          />
        </div>
        <div className="demo-scroll" data-scroll-x="">
          <div className="demo-box" style={{ width: 639 }}>
            <CheckboxGroup
              data-testid="w639"
              label="639"
              columns={2}
              options={EVENTS}
            />
          </div>
          <div className="demo-box" style={{ width: 640 }}>
            <CheckboxGroup
              data-testid="w640"
              label="640"
              columns={2}
              options={EVENTS}
            />
          </div>
        </div>
      </Section>
      <Section
        id="sample"
        title="시안 짝(스크린샷 비교 — 시안 28r과 같은 내용)"
      >
        <CheckboxGroup
          data-testid="group-sample"
          label="받을 알림"
          isRequired
          columns={2}
          options={EVENTS}
          defaultValue={["order"]}
          description="하나 이상 선택해 주십시오."
        />
      </Section>
      <Section id="group-states" title="그룹의 상태">
        <div className="demo-col">
          <CheckboxGroup
            data-testid="g-ro"
            label="읽기 전용"
            isReadOnly
            defaultValue={["order"]}
            options={EVENTS.slice(0, 2)}
          />
          <CheckboxGroup
            data-testid="g-pend"
            label="저장 중"
            isPending
            defaultValue={["order"]}
            options={EVENTS.slice(0, 2)}
          />
          <CheckboxGroup
            data-testid="g-dis"
            label="비활성"
            isDisabled
            description="관리자만 바꿉니다."
            defaultValue={["order"]}
            options={EVENTS.slice(0, 2)}
          />
          <CheckboxGroup
            label="주의"
            warningMessage="문자는 요금이 들 수 있습니다."
            options={EVENTS.slice(0, 2)}
          />
          <CheckboxGroup
            aria-label="라벨 없는 그룹"
            options={EVENTS.slice(0, 1)}
          />
          <CheckboxGroup data-testid="g-none" label="보기 없음" options={[]} />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <CheckboxGroup
          data-testid="long"
          label={KO60}
          columns={2}
          options={[
            { value: "a", label: KO60, help: KO60 },
            { value: "b", label: EN60, help: EN60 },
          ]}
          errorMessage={KO60}
        />
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <CheckboxGroup
            data-testid="f-group"
            label="받을 알림"
            name="event"
            defaultValue={["order", "quote"]}
            options={EVENTS}
          />
          <Checkbox name="agree" value="yes" data-testid="f-one">
            동의합니다
          </Checkbox>
        </EchoForm>
        <EchoForm id="echo-action" isAction>
          <CheckboxGroup
            label="받을 알림(폼 동작)"
            name="event"
            defaultValue={["price"]}
            options={EVENTS}
          />
        </EchoForm>
      </Section>
      <Section
        id="early-lock"
        title="하이드레이션 전에 누른 값 — 마감 · 비활성(05 20-5)"
      >
        <div className="demo-col">
          {LOCKED_ONE.map(([id, label, lock]) => (
            <EarlyOne key={id} id={id} label={label} {...lock} />
          ))}
          {LOCKED_GROUP.map(([id, label, lock, options]) => (
            <EarlyGroup
              key={id}
              id={id}
              label={label}
              options={options}
              {...lock}
            />
          ))}
        </div>
      </Section>
    </>
  )
}
