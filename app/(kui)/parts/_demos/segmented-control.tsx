"use client"

import { useState } from "react"
import { Button, SegmentedControl } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EchoForm } from "./_echo-form"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const PERIOD = [
  { value: "w", label: "1주" },
  { value: "m", label: "1개월" },
  { value: "q", label: "3개월" },
]
const LANG = [
  { value: "ko", label: "한국어" },
  { value: "en", label: "English", isDisabled: true },
  // 다른 말 글은 lang으로 알린다(3.1.2 · 결정 174 G5)
  { value: "ja", label: <span lang="ja">日本語</span> },
]
const SCORE = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
  "aria-label": `내 점수 ${i + 1}`,
}))

export default function SegmentedControlDemo() {
  const [early, setEarly] = useState({ v: "w" as string | null, n: 0 })
  const [v, setV] = useState<string | null>("w")
  const [n, setN] = useState(0)
  const [none, setNone] = useState<string | null>(null)
  const [must, setMust] = useState<string | null>(null)
  const [err, setErr] = useState(false)
  return (
    <>
      <Section id="early" title="하이드레이션 전에 누른 값(05 20-5)">
        <div className="demo-col">
          <SegmentedControl
            data-testid="early"
            label="기간(제어됨)"
            name="early"
            options={PERIOD}
            value={early.v}
            onChange={(x) => setEarly((e) => ({ v: x, n: e.n + 1 }))}
          />
          <TestOut data-testid="early-out">{`${early.v}|${early.n}`}</TestOut>
          <SegmentedControl
            data-testid="early-u"
            label="기간(조절 안 됨)"
            name="early-u"
            defaultValue="w"
            options={PERIOD}
          />
          <SegmentedControl
            data-testid="early-ro"
            label="기간(마감)"
            name="early-ro"
            isReadOnly
            defaultValue="w"
            options={PERIOD}
          />
        </div>
      </Section>
      <Section id="base" title="기간 — 옆 버튼과 같은 높이">
        <div className="demo-row" data-align-row="">
          <div>
            <SegmentedControl
              data-testid="base"
              aria-label="기간"
              options={PERIOD}
              value={v}
              onChange={(x) => {
                setV(x)
                setN((c) => c + 1)
              }}
            />
          </div>
          <Button data-testid="btn" variant="outline">
            조회
          </Button>
        </div>
        <div className="demo-row">
          <TestOut data-testid="base-value">{v}</TestOut>
          <TestOut data-testid="base-count">{n}</TestOut>
        </div>
      </Section>
      <Section id="none" title="아무것도 선택하지 않음 · 비활성 칸">
        <SegmentedControl
          data-testid="none"
          label="언어"
          options={LANG}
          value={none}
          onChange={setNone}
        />
        <TestOut data-testid="none-value">{none ?? "null"}</TestOut>
      </Section>
      <Section id="required" title="필수 · 거절 · 도움말 · 주의">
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
          <SegmentedControl
            data-testid="req"
            label="결제 주기"
            isRequired
            options={PERIOD}
            value={must}
            onChange={(x) => {
              setMust(x)
              setErr(false)
            }}
            description="나중에 바꿀 수 있습니다."
            errorMessage={err && "결제 주기를 선택해 주십시오."}
          />
          <div className="demo-row">
            <Button type="submit">저장</Button>
          </div>
        </form>
        <SegmentedControl
          label="주의"
          warningMessage="다음 달부터 적용됩니다."
          defaultValue="m"
          options={PERIOD}
        />
      </Section>
      <Section
        id="states"
        title="읽기 전용 · 저장 중 · 비활성 · 같은 너비 · 빈 값"
      >
        <div className="demo-col">
          <SegmentedControl
            data-testid="ro"
            label="기간(마감)"
            isReadOnly
            defaultValue="w"
            options={PERIOD}
          />
          <SegmentedControl
            data-testid="pend"
            label="저장 중"
            isPending
            defaultValue="w"
            options={PERIOD}
          />
          <SegmentedControl
            data-testid="dis"
            label="비활성"
            isDisabled
            description="관리자만 바꿉니다."
            defaultValue="w"
            options={PERIOD}
          />
          <SegmentedControl
            data-testid="full"
            label="같은 너비"
            fullWidth
            defaultValue="m"
            options={PERIOD}
          />
          <SegmentedControl
            data-testid="empty"
            label="보기 없음"
            options={[]}
          />
        </div>
      </Section>
      <Section id="score" title="점수 1-10">
        <SegmentedControl
          data-testid="score"
          label="내 점수"
          scale="score"
          options={SCORE}
        />
        <SegmentedControl
          data-testid="score-ro"
          label="내 점수(마감)"
          scale="score"
          isReadOnly
          defaultValue="8"
          options={SCORE}
        />
        <SegmentedControl
          data-testid="score-bad"
          label="점수"
          scale="score"
          errorMessage="점수를 선택해 주십시오."
          options={SCORE}
        />
        {/* 컨테이너가 아닌 부모 — 컴포넌트가 제 너비를 스스로 잰다 */}
        <div style={{ maxWidth: 380 }}>
          <SegmentedControl
            data-testid="plain"
            label="좁은 부모"
            scale="score"
            options={SCORE}
          />
        </div>
        <div className="demo-scroll" data-scroll-x="">
          {[400, 401, 600].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <SegmentedControl
                data-testid={`s${w}`}
                label={String(w)}
                scale="score"
                options={SCORE}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="long" title="긴 글 · 다섯 칸">
        <SegmentedControl
          data-testid="long"
          label={KO60}
          defaultValue="a"
          options={[
            { value: "a", label: KO60 },
            { value: "b", label: EN60 },
          ]}
          errorMessage={EN60}
        />
        <SegmentedControl
          data-testid="five"
          label="다섯 칸"
          defaultValue="1"
          options={[
            "전체 기간",
            "오늘 하루",
            "이번 주",
            "이번 달",
            "지난 석 달",
          ].map((label, i) => ({ value: String(i), label }))}
        />
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <SegmentedControl
            data-testid="f"
            label="기간"
            name="period"
            defaultValue="m"
            options={PERIOD}
          />
        </EchoForm>
        <EchoForm id="echo-action" isAction>
          <SegmentedControl
            label="기간(폼 동작)"
            name="period"
            defaultValue="q"
            options={PERIOD}
          />
        </EchoForm>
      </Section>
    </>
  )
}
