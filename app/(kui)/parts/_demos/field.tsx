"use client"

import { useState } from "react"
import {
  AmountInput,
  AppLink,
  Button,
  Field,
  FieldLinks,
  FormSection,
  PasswordField,
  Select,
  TextArea,
} from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS, PANEL, ST } from "./_cols"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 칸 너비 데모의 선택 칸 보기 */
const OPTS = [
  { value: "box", label: "박스" },
  { value: "bag", label: "봉투" },
]

const PHONE = /^0[0-9]{1,2}-?[0-9]{3,4}-?[0-9]{4}$/
const PHONE_HINT =
  "0으로 시작하는 전화번호를 입력해 주십시오. 하이픈(-)을 포함하지 않고 입력하셔도 정상적으로 접수됩니다."

/** 상태와 겹침 — 명세 0-3 */
const STATES = [
  ["plain", {}],
  ["help", { description: "사업자등록증에 적힌 이름입니다." }],
  ["invalid", { errorMessage: "상세 주소를 입력해 주십시오." }],
  ["invalid-only", { isInvalid: true, description: "도움말이 남습니다." }],
  ["warning", { warningMessage: "원문에서 근거를 찾지 못했습니다" }],
  ["readonly", { isReadOnly: true, description: "변경할 수 없습니다." }],
  ["disabled", { isDisabled: true, description: "쓸 수 없습니다." }],
  ["pending", { isPending: true }],
  [
    "invalid-warning",
    { errorMessage: "오류 글입니다.", warningMessage: "주의 글입니다." },
  ],
  ["invalid-readonly", { errorMessage: "오류 글입니다.", isReadOnly: true }],
  ["warning-readonly", { warningMessage: "주의 글입니다.", isReadOnly: true }],
  [
    "invalid-warning-readonly",
    {
      errorMessage: "오류 글입니다.",
      warningMessage: "주의 글입니다.",
      isReadOnly: true,
    },
  ],
  ["disabled-invalid", { errorMessage: "오류 글입니다.", isDisabled: true }],
  ["disabled-warning", { warningMessage: "주의 글입니다.", isDisabled: true }],
] as const

export default function FieldDemo() {
  const [who, setWho] = useState("")
  const [calls, setCalls] = useState<string[]>([])
  const [early, setEarly] = useState("")
  const [earlyCalls, setEarlyCalls] = useState(0)
  const [notes, setNotes] = useState(3)
  const [phone, setPhone] = useState("")
  const [phoneOk, setPhoneOk] = useState<boolean | null>(null)
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(0)
  const [limited, setLimited] = useState("")
  return (
    <>
      <Section id="basic" title="기본">
        <div style={COLS}>
          <Field
            data-testid="who"
            label="받는 분"
            description="송장에 인쇄됩니다."
            placeholder="김담당"
            value={who}
            onChange={(v) => {
              setWho(v)
              setCalls((c) => [...c, v])
            }}
          />
          <Field
            data-testid="uncontrolled"
            label="회사 이름"
            defaultValue="나란상사"
            name="company"
          />
          <Field data-testid="no-label" aria-label="메모" placeholder="메모" />
        </div>
        <TestOut data-testid="calls">{calls.join("|")}</TestOut>
      </Section>
      <Section id="required" title="필수 · 선택">
        <FormSection title="별표 폼(기본)">
          <div style={COLS}>
            <Field data-testid="req" label="받는 분" isRequired />
            <Field data-testid="opt-star" label="배송 요청" isOptional />
            <Field
              data-testid="quiet"
              label="이메일"
              type="email"
              isRequired
              hideRequiredMark
            />
          </div>
        </FormSection>
        <FormSection title="「(선택)」 폼" requiredMark="optional">
          <div style={COLS}>
            <Field data-testid="req-opt" label="받는 분" isRequired />
            <Field data-testid="opt" label="배송 요청" isOptional />
          </div>
        </FormSection>
      </Section>
      <Section id="states" title="상태와 겹침">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <Field
              key={id}
              data-testid={`s-${id}`}
              label={`칸 ${id}`}
              defaultValue="A-1024"
              {...p}
            />
          ))}
        </div>
      </Section>
      <Section
        id="sample"
        title="시안 짝(스크린샷 비교 — 시안 13 · 13+와 같은 내용)"
      >
        <div style={ST}>
          <Field
            data-testid="v-req"
            label="받는 분"
            isRequired
            defaultValue="김민지"
          />
          <FormSection requiredMark="optional">
            <Field
              data-testid="v-opt"
              label="회사 이름"
              isOptional
              description="사업자등록증에 적힌 이름입니다."
            />
          </FormSection>
          <Field
            data-testid="v-invalid"
            label="주소"
            defaultValue="경기도 성남시 분당구"
            errorMessage="상세 주소를 입력해 주십시오."
          />
        </div>
        <div style={PANEL}>
          <div style={ST}>
            <Field
              data-testid="v-warning"
              label="수량"
              defaultValue="1,000"
              warningMessage="원문에서 근거를 찾지 못했습니다"
            />
            <Field
              data-testid="v-warning-readonly"
              label="수량(확정한 뒤 읽기 전용)"
              defaultValue="1,000"
              isReadOnly
              warningMessage="원문에서 근거를 찾지 못했습니다"
            />
          </div>
        </div>
      </Section>
      <Section id="switch" title="오류 → 주의 → 도움말">
        <div className="demo-row">
          <Field
            data-testid="sw"
            label="수량"
            defaultValue="1,000"
            description="도움말입니다."
            warningMessage={notes >= 2 ? "주의 글입니다." : undefined}
            errorMessage={notes >= 3 ? "오류 글입니다." : undefined}
          />
          <Button
            size="sm"
            variant="outline"
            data-testid="sw-next"
            onPress={() => setNotes((n) => (n === 1 ? 3 : n - 1))}
          >
            다음
          </Button>
        </div>
      </Section>
      <Section id="keyboard" title="키보드">
        <form
          style={COLS}
          data-testid="kb-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            setSent((n) => n + 1)
          }}
        >
          <Field data-testid="kb-1" label="보통" />
          <Field
            data-testid="kb-2"
            label="읽기 전용"
            isReadOnly
            defaultValue="A"
          />
          <Field data-testid="kb-3" label="비활성" isDisabled />
          <Button data-testid="kb-end" variant="outline">
            다음 버튼
          </Button>
          <button type="submit" hidden />
          <TestOut data-testid="sent">{sent}</TestOut>
        </form>
      </Section>
      <Section id="submit" title="첫 오류 필드로 포커스">
        <form
          data-testid="form"
          noValidate
          style={COLS}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const data = new FormData(form)
            const next: Record<string, string> = {}
            if (!data.get("a")) next.a = "받는 분을 입력해 주십시오"
            if (!data.get("b")) next.b = "주소를 입력해 주십시오"
            if (!data.get("c")) next.c = "연락처를 입력해 주십시오"
            setErrors(next)
            requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <Field
            data-testid="a"
            label="받는 분"
            name="a"
            isRequired
            errorMessage={errors.a}
          />
          <Field
            data-testid="b"
            label="주소"
            name="b"
            isRequired
            errorMessage={errors.b}
          />
          <Field
            data-testid="c"
            label="연락처"
            name="c"
            isRequired
            errorMessage={errors.c}
          />
          <div>
            <Button type="submit" data-testid="save">
              저장
            </Button>
          </div>
        </form>
      </Section>
      <Section id="leave" title="떠날 때 형식 검사">
        <Field
          data-testid="email"
          label="이메일"
          type="email"
          value={email}
          onChange={setEmail}
          errorMessage={emailError || undefined}
          onBlur={() =>
            setEmailError(
              email && !/@/.test(email) ? "이메일 형식이 아닙니다." : ""
            )
          }
        />
      </Section>
      <Section id="link" title="오류 안 링크(13r-2)">
        <div style={{ maxWidth: 448 }}>
          <Field
            data-testid="taken"
            label="이메일"
            type="email"
            defaultValue="manager@example.com"
            errorMessage={
              <>
                <b>이미 가입된 이메일입니다.</b> 로그인하거나 다른 이메일로
                가입해 주십시오.{" "}
                <FieldLinks>
                  <AppLink href="/parts/button">로그인</AppLink> ·{" "}
                  <AppLink href="/parts/button-link">비밀번호 재설정</AppLink>
                </FieldLinks>
              </>
            }
          />
        </div>
      </Section>
      <Section id="phone" title="전화(13r-3)">
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 448 }}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setPhoneOk(PHONE.test(phone.trim()))
            requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <Field
            data-testid="phone"
            label="연락처"
            type="tel"
            inputMode="tel"
            maxLength={20}
            autoComplete="off"
            value={phone}
            onChange={(v) => {
              setPhone(v)
              setPhoneOk(null)
            }}
            description={PHONE_HINT}
            errorMessage={phoneOk === false ? PHONE_HINT : undefined}
          />
          <div className="demo-row">
            <Button type="submit" variant="outline" data-testid="phone-go">
              확인
            </Button>
            <span role="status" data-testid="phone-ok">
              {phoneOk ? "접수할 수 있는 번호입니다." : ""}
            </span>
          </div>
        </form>
      </Section>
      <Section id="early" title="하이드레이션 전에 친 글">
        <Field
          data-testid="early"
          label="도시"
          value={early}
          onChange={(v) => {
            setEarly(v)
            setEarlyCalls((n) => n + 1)
          }}
        />
        <TestOut data-testid="early-out">{`${early}|${earlyCalls}`}</TestOut>
      </Section>
      <Section id="limit" title="한도(막음)">
        <Field
          data-testid="limit"
          label="다섯 글자까지"
          maxLength={5}
          countBy="codepoint"
          value={limited}
          onChange={setLimited}
        />
      </Section>
      <Section
        id="width"
        title="필드 너비 — 부모의 1/1 · 1/2 · 1/4 · 부모 400 아래 1/1(W2 판정 5-1)"
      >
        <div data-testid="width-box">
          <Field data-testid="w-full" label="꽉 참(기본 1/1)" />
          <Field data-testid="w-half" label="1/2" width="half" />
          <Field data-testid="w-quarter" label="1/4" width="quarter" />
          <TextArea data-testid="w-textarea" label="여러 줄 1/2" width="half" />
          <AmountInput
            data-testid="w-amount"
            label="금액 1/4"
            unit="원"
            width="quarter"
          />
          <PasswordField
            data-testid="w-password"
            label="비밀번호 1/2"
            autoComplete="current-password"
            width="half"
          />
          <Select
            data-testid="w-select"
            label="분류 1/4"
            width="quarter"
            options={OPTS}
          />
        </div>
        <div data-testid="width-narrow" style={{ width: 200 }}>
          <Field data-testid="w-narrow" label="좁은 부모" width="half" />
        </div>
        <div
          className="demo-scroll"
          data-scroll-x=""
          role="region"
          aria-label="부모 399 · 400 임계값"
          tabIndex={0}
        >
          {[399, 400].map((w) => (
            <div key={w} data-testid={`width-${w}`} style={{ width: w }}>
              <Field
                data-testid={`w-${w}-half`}
                label={`부모 ${w} 1/2`}
                width="half"
              />
              <Select
                data-testid={`w-${w}-quarter`}
                label={`부모 ${w} 1/4`}
                width="quarter"
                options={OPTS}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section
        id="width-grid"
        title="폼 섹션(FormSection) — 이어진 1/2 · 1/4는 한 행에 나란히 · 섹션 400 아래는 모두 1/1"
      >
        <FormSection data-testid="width-grid">
          <Field data-testid="g-h1" label="1/2 가" width="half" />
          <Field data-testid="g-h2" label="1/2 나" width="half" />
          <Field data-testid="g-h3" label="1/2 다" width="half" />
          <AmountInput
            data-testid="g-q1"
            label="1/4 가"
            unit="원"
            width="quarter"
          />
          <Select
            data-testid="g-q2"
            label="1/4 나"
            width="quarter"
            options={OPTS}
          />
          <Field data-testid="g-q3" label="1/4 다" width="quarter" />
          <Field data-testid="g-q4" label="1/4 라" width="quarter" />
          <Field data-testid="g-q5" label="1/4 마" width="quarter" />
          <Field data-testid="g-q6" label="1/4 바" width="quarter" />
          <TextArea data-testid="g-full" label="여러 줄 1/1" />
        </FormSection>
        <div
          className="demo-scroll"
          data-scroll-x=""
          role="region"
          aria-label="좁은 그룹 399"
          tabIndex={0}
        >
          <div style={{ width: 399 }}>
            <FormSection data-testid="width-grid-399">
              <Field data-testid="n-h1" label="좁은 1/2 가" width="half" />
              <Field data-testid="n-h2" label="좁은 1/2 나" width="half" />
              <Select
                data-testid="n-q1"
                label="좁은 1/4"
                width="quarter"
                options={OPTS}
              />
            </FormSection>
          </div>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div style={COLS}>
          <Field
            data-testid="long-ko"
            label={KO60}
            defaultValue={KO60}
            description={KO60}
          />
          <Field
            data-testid="long-en"
            label={EN60}
            defaultValue={EN60}
            errorMessage={EN60}
          />
          <Field
            data-testid="long-err"
            label="주소"
            defaultValue="경기도"
            errorMessage={`${KO60} 두 줄이 넘는 오류 글입니다. ${KO60}`}
          />
        </div>
      </Section>
    </>
  )
}
