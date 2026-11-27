"use client"

import { useState } from "react"
import {
  Button,
  EditableSection,
  EditableSections,
  Field,
  HiddenValue,
  PasswordField,
  type EditResult,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const RESULTS = {
  성공: { ok: true },
  "성공 + 경고": {
    ok: true,
    warning: {
      title: "저장했습니다",
      detail: "변경 알림 메일은 보내지 못했습니다.",
    },
  },
  거절: {
    ok: false,
    problem: {
      title: "다른 사람이 먼저 수정했습니다",
      detail: "새로고침한 뒤 다시 수정해 주십시오.",
    },
  },
  "칸 오류": { ok: false, errors: { who: "쓸 수 없는 이름입니다." } },
} satisfies Record<string, EditResult>
type Kind = keyof typeof RESULTS | "끊김"

/** 44 DetailList가 오기 전의 보기 조각 */
function View({ rows }: { rows: [string, string][] }) {
  return (
    <dl
      data-slot="detail-list"
      style={{ display: "grid", gap: "8px 12px", margin: 0 }}
    >
      {rows.map(([k, v]) => (
        <div key={k} style={{ display: "contents" }}>
          <dt style={{ color: "var(--muted)" }}>{k}</dt>
          <dd style={{ margin: 0, minWidth: 0, overflowWrap: "anywhere" }}>
            {v}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default function EditableSectionDemo() {
  const [kind, setKind] = useState<Kind>("성공")
  const [sent, setSent] = useState(0)
  const [keys, setKeys] = useState<string[]>([])
  const [who, setWho] = useState("김민지")
  const [addr, setAddr] = useState("경기도 성남시 분당구")
  const submit = async (
    values: Record<string, string>,
    { key }: { key: string }
  ): Promise<EditResult> => {
    setSent((n) => n + 1)
    setKeys((k) => [...k, key])
    await new Promise((r) => setTimeout(r, 600))
    if (kind === "끊김") throw new Error("network")
    const r = RESULTS[kind]
    if (r.ok) {
      if (values.who !== undefined) setWho(values.who)
      if (values.addr !== undefined) setAddr(values.addr)
    }
    return r
  }
  return (
    <>
      <Section id="answer" title="서버의 답">
        <div className="demo-row" role="group" aria-label="서버의 답">
          {(["성공", "성공 + 경고", "거절", "칸 오류", "끊김"] as Kind[]).map(
            (k) => (
              <Button
                key={k}
                size="xs"
                variant={k === kind ? "secondary" : "outline"}
                data-testid={`kind-${k}`}
                onPress={() => setKind(k)}
              >
                {k}
              </Button>
            )
          )}
        </div>
        <output data-testid="sent">{sent}</output>
        <output data-testid="keys" hidden>
          {keys.join(",")}
        </output>
      </Section>
      <Section id="sections" title="구역 셋 — 한 번에 하나만 고침">
        <div style={{ maxWidth: 640, display: "grid", gap: 16 }}>
          <EditableSections>
            <EditableSection
              id="ship"
              data-testid="ship"
              title="배송지"
              description="주문서의 기본 배송지입니다."
              doneMessage="배송지를 저장했습니다"
              view={
                <View
                  rows={[
                    ["받는 분", who],
                    ["주소", addr],
                  ]}
                />
              }
              form={({ errors, isPending }) => (
                <>
                  <input type="hidden" name="ver" value="3" />
                  <Field
                    data-testid="who"
                    label="받는 분"
                    name="who"
                    defaultValue={who}
                    isRequired
                    isPending={isPending}
                    errorMessage={errors.who}
                  />
                  <Field
                    data-testid="addr"
                    label="주소"
                    name="addr"
                    defaultValue={addr}
                    isPending={isPending}
                    errorMessage={errors.addr}
                  />
                </>
              )}
              onSubmit={submit}
            />
            <EditableSection
              id="contact"
              data-testid="contact"
              title="담당자"
              view={<View rows={[["연락처", "010-1234-5678"]]} />}
              form={
                <Field
                  label="연락처"
                  name="phone"
                  defaultValue="010-1234-5678"
                />
              }
              onSubmit={submit}
            />
            <EditableSection
              id="password"
              data-testid="password"
              title="비밀번호"
              view={<HiddenValue />}
              form={({ errors, isPending }) => (
                <>
                  <PasswordField
                    autoComplete="new-password"
                    label="새 비밀번호"
                    name="next"
                    isPending={isPending}
                    errorMessage={errors.next}
                  />
                  <PasswordField
                    autoComplete="new-password"
                    label="새 비밀번호 확인"
                    name="again"
                    isPending={isPending}
                    errorMessage={errors.again}
                  />
                </>
              )}
              onSubmit={submit}
            />
          </EditableSections>
        </div>
        <div data-testid="hidden-value">
          <HiddenValue />
        </div>
      </Section>
      <Section
        id="server-error"
        title="서버가 준 칸 오류 — 열린 채 시작(비밀번호)"
      >
        <div style={{ maxWidth: 640, display: "grid", gap: 16 }}>
          <EditableSections>
            <EditableSection
              id="pw2"
              data-testid="pw2"
              title="비밀번호 변경"
              view={<HiddenValue />}
              defaultErrors={{ again: "두 비밀번호가 다릅니다." }}
              form={({ errors, isPending }) => (
                <>
                  <PasswordField
                    autoComplete="new-password"
                    label="새 비밀번호"
                    name="next"
                    isPending={isPending}
                    errorMessage={errors.next}
                  />
                  <PasswordField
                    autoComplete="new-password"
                    data-testid="pw2-again"
                    label="새 비밀번호 확인"
                    name="again"
                    isPending={isPending}
                    errorMessage={errors.again}
                  />
                </>
              )}
              onSubmit={submit}
            />
            <EditableSection
              id="other"
              data-testid="other"
              title="이메일"
              view={<View rows={[["이메일", "buyer@example.com"]]} />}
              form={<Field label="이메일" name="mail" type="email" />}
              onSubmit={submit}
            />
          </EditableSections>
        </div>
      </Section>
      <Section id="long" title="긴 제목 · 긴 값">
        <div style={{ maxWidth: 640 }}>
          <EditableSection
            id="long"
            data-testid="long"
            title={KO60}
            view={<View rows={[[KO60, EN60]]} />}
            form={<Field label={KO60} name="long" defaultValue={EN60} />}
            onSubmit={submit}
          />
        </div>
      </Section>
    </>
  )
}
