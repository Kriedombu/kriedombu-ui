"use client"

import { useState } from "react"
import { Button, ComboBox, Scope } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EchoForm } from "./_echo-form"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const ACC = [
  { value: "ALL", label: "전체" },
  { value: "naran", label: "나란상사", help: "000-12-34567" },
  { value: "hanbit", label: "한빛상사", help: "000-22-10293" },
  { value: "gaon", label: "가온물류 남동센터", help: "000-81-55120" },
  { value: "dodam", label: "도담문구", help: "000-45-90018" },
  { value: "n12", label: "12호 창고" },
]
const LONG = [
  { value: "ko", label: KO60, help: KO60 },
  { value: "en", label: EN60, help: EN60 },
]

/** 하이드레이션 전에 친 글(05 20-5) — 값과 onChange 수를 보인다 */
function Early({ id, label }: { id: string; label: string }) {
  const [x, setX] = useState({ v: "hanbit", n: 0 })
  return (
    <div className="demo-col">
      <ComboBox
        data-testid={id}
        label={label}
        options={ACC}
        value={x.v}
        emptyValue="ALL"
        onChange={(v) => setX((e) => ({ v, n: e.n + 1 }))}
      />
      <TestOut data-testid={`${id}-out`}>{`${x.v}|${x.n}`}</TestOut>
    </div>
  )
}

export default function ComboBoxDemo() {
  const [v, setV] = useState("hanbit")
  const [n, setN] = useState(0)
  const [plain, setPlain] = useState("")
  const [must, setMust] = useState("")
  const [err, setErr] = useState(false)
  const [submits, setSubmits] = useState(0)
  return (
    <>
      <Section id="early" title="하이드레이션 전에 친 글(05 20-5)">
        <div className="demo-row">
          <Early id="early" label="거래처(친 채 머묾)" />
          <Early id="early-left" label="거래처(치고 떠남)" />
          <Early id="early-empty" label="거래처(비우고 떠남)" />
          <Button variant="outline" data-testid="early-after">
            다음 필드
          </Button>
        </div>
      </Section>
      <Section id="base" title="고른 값에서 시작 — 해제하면 「전체」">
        <ComboBox
          data-testid="base"
          label="거래처"
          options={ACC}
          value={v}
          emptyValue="ALL"
          emptyText="맞는 거래처가 없습니다"
          placeholder="상호 · 사업자등록번호"
          onChange={(x) => {
            setV(x)
            setN((c) => c + 1)
          }}
          description="이름이나 사업자등록번호로 검색합니다."
        />
        <div className="demo-row">
          <TestOut data-testid="base-value">{v}</TestOut>
          <TestOut data-testid="base-count">{n}</TestOut>
          <Button variant="outline" data-testid="after">
            다음 필드
          </Button>
          <Button
            variant="outline"
            data-testid="outside"
            onPress={() => setV("dodam")}
          >
            밖에서 도담문구로
          </Button>
        </div>
      </Section>
      <Section id="plain" title="빈 값에서 시작">
        <form
          data-testid="plain-form"
          onSubmit={(e) => {
            e.preventDefault()
            setSubmits((c) => c + 1)
          }}
        >
          <ComboBox
            data-testid="plain"
            label="담당 거래처"
            options={ACC.slice(1)}
            value={plain}
            onChange={setPlain}
            placeholder="이름으로 검색"
          />
          <TestOut data-testid="plain-value">{plain}</TestOut>
          <TestOut data-testid="submits">{submits}</TestOut>
        </form>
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
          <ComboBox
            data-testid="req"
            label="출고 거래처"
            isRequired
            options={ACC.slice(1)}
            value={must}
            onChange={(x) => {
              setMust(x)
              setErr(false)
            }}
            description="출고 담당 거래처입니다."
            errorMessage={err && "거래처를 선택해 주십시오."}
          />
          <div className="demo-row">
            <Button type="submit">저장</Button>
          </div>
        </form>
      </Section>
      <Section id="states" title="읽기 전용 · 저장 중 · 비활성 · 주의 · 숨김">
        <div className="demo-col">
          <ComboBox
            data-testid="ro"
            label="읽기 전용"
            isReadOnly
            defaultValue="gaon"
            options={ACC}
          />
          <ComboBox
            data-testid="ro-bad"
            label="읽기 전용 + 오류"
            isReadOnly
            errorMessage="거래가 멈춘 곳입니다."
            defaultValue="gaon"
            options={ACC}
          />
          <ComboBox
            data-testid="pend"
            label="저장 중"
            isPending
            defaultValue="gaon"
            options={ACC}
          />
          <ComboBox
            data-testid="dis"
            label="비활성"
            isDisabled
            defaultValue="gaon"
            description="관리자만 바꿉니다."
            options={ACC}
          />
          <ComboBox
            data-testid="warn"
            label="주의"
            warningMessage="한도를 넘을 수 있습니다."
            defaultValue="gaon"
            options={ACC}
          />
          <ComboBox
            data-testid="hidden"
            label="숨긴 라벨"
            isLabelHidden
            placeholder="이름으로 검색"
            options={ACC}
          />
          <ComboBox data-testid="none" label="보기 없음" options={[]} />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-box" style={{ width: 240, maxWidth: "100%" }}>
          <ComboBox
            data-testid="long"
            label={KO60}
            defaultValue="ko"
            errorMessage={EN60}
            options={LONG}
          />
        </div>
      </Section>
      <Section id="scope" title="스코프의 밀도를 물려받는 패널">
        <Scope density="roomy">
          <ComboBox data-testid="roomy" label="넉넉" options={ACC} />
        </Scope>
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <ComboBox
            data-testid="f"
            label="거래처"
            name="acc"
            defaultValue="naran"
            options={ACC}
          />
        </EchoForm>
        <EchoForm id="echo-action" isAction>
          <ComboBox
            label="거래처(폼 동작)"
            name="acc"
            defaultValue="dodam"
            options={ACC}
          />
        </EchoForm>
      </Section>
    </>
  )
}
