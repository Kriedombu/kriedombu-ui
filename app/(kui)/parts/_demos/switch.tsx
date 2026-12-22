"use client"

import { useState } from "react"
import { DataTable, Switch, type Column } from "kriedombu-ui"

import { EchoForm } from "./_echo-form"
import { held, useFailingSave } from "./_failing-save"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

type Lock = { isReadOnly?: boolean; isPending?: boolean; isDisabled?: boolean }
/** 하이드레이션 전에 눌러도 바뀌지 않아야 하는 칸 — 마감(읽기 전용 · 기다림) · 비활성 */
const LOCKED: [string, string, Lock][] = [
  ["early-ro", "읽기 전용", { isReadOnly: true }],
  ["early-pend", "응답 기다림", { isPending: true }],
  ["early-dis", "비활성", { isDisabled: true }],
]

function EarlyLocked({
  id,
  label,
  ...lock
}: Lock & { id: string; label: string }) {
  const [s, setS] = useState({ on: false, n: 0 })
  return (
    <>
      <Switch
        data-testid={id}
        name={id}
        isSelected={s.on}
        onChange={(v) => setS((x) => ({ on: v, n: x.n + 1 }))}
        {...lock}
      >
        {label}
      </Switch>
      <TestOut data-testid={`${id}-out`}>{`${s.on}|${s.n}`}</TestOut>
    </>
  )
}

type Goods = { id: string; name: string; isShown: boolean }
const GOODS: Goods[] = [
  { id: "rice", name: "유기농 쌀 10kg", isShown: true },
  { id: "brown", name: "현미 5kg", isShown: false },
]
/** 표 셀 안 — 열 헤더(「노출」)가 뜻을 알리고 셀에는 글을 두지 않는다. 이름은 aria-label(행 이름 + 열) */
const GOODS_COLUMNS: Column<Goods>[] = [
  { id: "name", label: "상품", isRowHeader: true, cell: (g) => g.name },
  {
    id: "shown",
    label: "노출",
    cell: (g) => (
      <Switch
        data-testid={`cell-${g.id}`}
        aria-label={`${g.name} 노출`}
        defaultSelected={g.isShown}
      />
    ),
  },
]

export default function SwitchDemo() {
  const [early, setEarly] = useState({ on: false, n: 0 })
  const [on, setOn] = useState(false)
  const [n, setN] = useState(0)
  const [note, setNote] = useState("")
  // 테스트가 실패하는 때를 정할 수 있다(window.__kuiHold) — 부하에서 0.3초가 테스트의 「바로 켜짐」보다 먼저 끝날 수 있음
  const [fail, changeFail] = useFailingSave(false, 300, () =>
    setNote("저장하지 못했습니다. 다시 시도해 주십시오.")
  )
  const [lock, setLock] = useState(false)
  const [busy, setBusy] = useState(false)
  const [calls, setCalls] = useState(0)
  const [submits, setSubmits] = useState(0)
  return (
    <>
      <Section id="early" title="하이드레이션 전에 누른 값(05 20-5)">
        <div className="demo-col">
          <Switch
            data-testid="early"
            name="early"
            isSelected={early.on}
            onChange={(v) => setEarly((x) => ({ on: v, n: x.n + 1 }))}
          >
            알림 받기(제어됨)
          </Switch>
          <TestOut data-testid="early-out">{`${early.on}|${early.n}`}</TestOut>
          <Switch data-testid="early-u" name="early-u">
            광고 알림(조절 안 됨)
          </Switch>
        </div>
      </Section>
      <Section id="base" title="누르는 즉시 적용">
        <div className="demo-col">
          <Switch
            data-testid="base"
            isSelected={on}
            onChange={(v) => {
              setOn(v)
              setN((c) => c + 1)
            }}
          >
            알림 받기
          </Switch>
          <TestOut data-testid="base-count">{n}</TestOut>
          <Switch defaultSelected data-testid="uncontrolled">
            자동 승인
          </Switch>
          <Switch
            data-testid="desc"
            description="주문이 바뀔 때마다 메일로 보냅니다."
          >
            주문 메일
          </Switch>
        </div>
      </Section>
      <Section id="fail" title="실패하면 앱이 되돌림 · 응답을 기다림">
        <div className="demo-col">
          <Switch data-testid="fail" isSelected={fail} onChange={changeFail}>
            마케팅 수신
          </Switch>
          <p role="status" data-testid="note">
            {note}
          </p>
          <Switch
            data-testid="lock"
            isSelected={lock}
            isPending={busy}
            onChange={(v) => {
              setLock(v)
              setCalls((c) => c + 1)
              setBusy(true)
              // 테스트가 응답하는 때를 정할 수 있다(window.__kuiHold) — 부하에서 0.8초가 「응답 전 다시 누름」보다 먼저 끝났음(파이어폭스)
              const done = () => setBusy(false)
              if (held().__kuiHold) held().__kuiDone = done
              else setTimeout(done, 800)
            }}
          >
            자동 결제
          </Switch>
          <TestOut data-testid="lock-count">{calls}</TestOut>
        </div>
      </Section>
      <Section id="states" title="비활성 · 읽기 전용">
        <div className="demo-col">
          <Switch isDisabled data-testid="dis" description="관리자만 바꿉니다.">
            쓸 수 없음
          </Switch>
          <Switch isDisabled defaultSelected description="관리자만 바꿉니다.">
            켜진 채 쓸 수 없음
          </Switch>
          <Switch isReadOnly data-testid="ro">
            읽기 전용
          </Switch>
          <Switch isReadOnly defaultSelected data-testid="ro-on">
            켜진 읽기 전용
          </Switch>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <Switch data-testid="long" description={KO60}>
            {KO60}
          </Switch>
          <Switch description={EN60}>{EN60}</Switch>
        </div>
      </Section>
      <Section
        id="in-cell"
        title="표 셀 안 — 보이는 글 없이 aria-label"
        note="열 헤더가 뜻을 알리는 셀 — 글 칸을 그리지 않아 오른쪽에 빈 자리가 없음 · 터치 영역 24 이상"
      >
        <DataTable
          data-testid="goods"
          label="상품 노출"
          columns={GOODS_COLUMNS}
          rows={GOODS}
        />
      </Section>
      <Section id="enter" title="폼 안의 Enter는 제출">
        <form
          data-testid="enter-form"
          onSubmit={(e) => {
            e.preventDefault()
            setSubmits((c) => c + 1)
          }}
        >
          <Switch data-testid="enter">알림 받기</Switch>
          <button type="submit" hidden />
          <TestOut data-testid="submits">{submits}</TestOut>
        </form>
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <Switch name="mail" value="yes" defaultSelected data-testid="f">
            주문 메일
          </Switch>
          <Switch name="sms" value="yes">
            문자
          </Switch>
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
