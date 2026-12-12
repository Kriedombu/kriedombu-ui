"use client"

import { useState } from "react"
import {
  Button,
  DateField,
  Field,
  FormFrame,
  FormSection,
  TextArea,
} from "kriedombu-ui"
import { fieldsOf, useSave, type SaveResult } from "kriedombu-ui/app"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

const PHONE = /^0[0-9]{1,2}-?[0-9]{3,4}-?[0-9]{4}$/
const PHONE_HINT =
  "0으로 시작하는 전화번호를 입력해 주십시오. 하이픈(-)을 포함하지 않고 입력하셔도 정상적으로 접수됩니다."
const RESULTS = {
  성공: { ok: true },
  "성공 + 경고": {
    ok: true,
    warning: { title: "저장했습니다", detail: "알림은 보내지 못했습니다." },
  },
  거절: {
    ok: false,
    problem: { title: "저장하지 못했습니다", detail: "담당자가 아닙니다." },
  },
  "칸 오류": { ok: false, errors: { who: "쓸 수 없는 이름입니다." } },
  오류: {
    ok: false,
    isRetryable: true,
    problem: {
      title: "연결이 끊겼습니다",
      detail: "네트워크를 확인한 뒤 다시 시도해 주십시오.",
    },
  },
} satisfies Record<string, SaveResult>
type Kind = keyof typeof RESULTS

export default function FormFrameDemo() {
  const [kind, setKind] = useState<Kind>("성공")
  const [sent, setSent] = useState(0)
  const [done, setDone] = useState(0)
  const save = useSave<{ who: string; phone: string }>({
    failed: { title: "저장하지 못했습니다" },
    send: async () => {
      setSent((n) => n + 1)
      await new Promise((r) => setTimeout(r, 600))
      return RESULTS[kind]
    },
  })
  return (
    <>
      <Section id="save" title="저장 폼(13r)">
        <div className="demo-row" role="group" aria-label="서버의 답">
          {(Object.keys(RESULTS) as Kind[]).map((k) => (
            <Button
              key={k}
              size="xs"
              variant={k === kind ? "secondary" : "outline"}
              data-testid={`kind-${k}`}
              onPress={() => setKind(k)}
            >
              {k}
            </Button>
          ))}
        </div>
        <div style={{ maxWidth: 448 }}>
          <FormFrame
            data-testid="frame"
            aria-label="배송 정보"
            notice={
              save.result && (
                <p data-testid="notice">
                  <b>{save.result.title}</b>
                  {` ${save.result.text}`}
                </p>
              )
            }
            onSubmit={(e) => {
              e.preventDefault()
              void save.run(
                e.currentTarget,
                (errs) => {
                  const v = fieldsOf(e.currentTarget)
                  const body = { who: v("who"), phone: v("phone") }
                  if (!body.who) errs.who = "받는 분을 입력해 주십시오"
                  if (!PHONE.test(body.phone)) errs.phone = PHONE_HINT
                  return body
                },
                () => setDone((n) => n + 1)
              )
            }}
            actions={
              <Button
                type="submit"
                data-testid="save"
                fullWidth="narrow"
                isPending={save.isPending}
                pendingLabel="저장 중"
              >
                저장
              </Button>
            }
          >
            <Field
              data-testid="who"
              label="받는 분"
              name="who"
              isRequired
              isPending={save.isPending}
              errorMessage={save.errors.who}
            />
            <Field
              data-testid="phone"
              label="연락처"
              name="phone"
              type="tel"
              inputMode="tel"
              maxLength={20}
              isRequired
              isPending={save.isPending}
              errorMessage={save.errors.phone}
            />
            <DateField
              data-testid="wish"
              label="희망일"
              name="wish"
              isPending={save.isPending}
            />
            <TextArea
              data-testid="memo"
              label="배송 요청"
              name="memo"
              rows={2}
              isOptional
              description="배송 기사님께 전달됩니다."
              isPending={save.isPending}
            />
          </FormFrame>
        </div>
        <TestOut data-testid="out">{`${sent}|${done}`}</TestOut>
      </Section>
      <Section id="width" title="버튼 — 480 이하에서 꽉">
        <div className="demo-scroll" data-scroll-x="">
          {[480, 481].map((w) => (
            <div key={w} style={{ width: w }}>
              <FormFrame
                aria-label={`너비 ${w}`}
                actions={
                  <Button fullWidth="narrow" data-testid={`w-${w}`}>
                    저장
                  </Button>
                }
              >
                <Field label="이름" />
              </FormFrame>
            </div>
          ))}
        </div>
      </Section>
      <Section id="section" title="그룹 · 필수 표시 방식">
        <FormFrame aria-label="묶음이 둘인 폼" requiredMark="optional">
          <FormSection
            data-testid="sec"
            title="담당자"
            description="연락을 받는 분입니다."
          >
            <Field data-testid="f1" label="이름" isRequired />
            <Field data-testid="f2" label="부서" isOptional />
          </FormSection>
          <FormSection title="별표로 바꾼 묶음" requiredMark="asterisk">
            <Field data-testid="f3" label="이름" isRequired />
          </FormSection>
        </FormFrame>
      </Section>
    </>
  )
}
