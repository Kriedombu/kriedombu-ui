"use client"

import { useRef, useState } from "react"
import {
  AppLink,
  Button,
  Checkbox,
  Field,
  FormDialog,
  Menu,
  Select,
  leaveTo,
  requestLeave,
  useLeaveGuard,
} from "kriedombu-ui"

import { DemoField } from "./_field"
import { Section } from "./_section"
import { TestOut } from "./_test-out"

const LINK = { display: "inline-block", minHeight: 24 }
const FIELDS = ["name", "memo", "mail"] as const

/** 조절 안 된 폼 — 필드 값이 처음 값과 다르면 바뀜 */
function Form({ id }: { id: string }) {
  const form = useRef<HTMLFormElement>(null)
  const [saved, setSaved] = useState(0)
  const guard = useLeaveGuard({
    formRef: form,
    fields: FIELDS.map((f) => `${id}-${f}`),
  })
  return (
    <form
      ref={form}
      className="demo-col"
      data-testid={id}
      onSubmit={(e) => {
        e.preventDefault()
        guard.clear()
        setSaved((n) => n + 1)
      }}
    >
      <DemoField label="받는 분" name={`${id}-name`} defaultValue="김민지" />
      <DemoField label="요청 사항" name={`${id}-memo`} multiline />
      <Checkbox name={`${id}-mail`} value="on">
        메일 받기
      </Checkbox>
      <div className="demo-row">
        <Button type="submit" data-testid={`${id}-save`}>
          저장하고 머묾
        </Button>
        <Button
          variant="outline"
          data-testid={`${id}-done`}
          onPress={() => guard.done("/parts/mark")}
        >
          저장하고 옮김
        </Button>
        <Button
          variant="ghost"
          data-testid={`${id}-release`}
          onPress={guard.release}
        >
          안내 끄기
        </Button>
        <TestOut data-testid={`${id}-saved`}>{saved}</TestOut>
      </div>
    </form>
  )
}

/** formRef 패턴 + 안에서 조절되는 필드(13 Field) · 입력 사건 없이 바뀌는 선택 필드(31) — 처음 값은 붙을 때 기억 */
function Inner() {
  const form = useRef<HTMLFormElement>(null)
  const [saved, setSaved] = useState(0)
  const guard = useLeaveGuard({ formRef: form, fields: ["c-name", "c-kind"] })
  return (
    <form
      ref={form}
      className="demo-col"
      data-testid="c"
      onSubmit={(e) => {
        e.preventDefault()
        guard.clear()
        setSaved((n) => n + 1)
      }}
    >
      <Field
        label="담당자"
        name="c-name"
        defaultValue="김민지"
        data-testid="early"
      />
      <Select
        label="포장"
        name="c-kind"
        defaultValue="box"
        options={[
          { value: "box", label: "상자" },
          { value: "bag", label: "봉투" },
        ]}
        data-testid="c-kind"
      />
      <div className="demo-row">
        <Button type="submit" data-testid="c-save">
          저장하고 머묾
        </Button>
        <Button
          variant="outline"
          data-testid="c-done"
          onPress={() => guard.done("/parts/mark", "replace")}
        >
          저장하고 옮김(replace)
        </Button>
        <TestOut data-testid="c-saved">{saved}</TestOut>
      </div>
    </form>
  )
}

/** 조절된 폼 — 어드민 패턴 */
function Controlled() {
  const [v, setV] = useState("")
  const guard = useLeaveGuard({ isDirty: v !== "" })
  return (
    <div className="demo-col">
      <DemoField label="제목" name="controlled" value={v} onChange={setV} />
      <div className="demo-row">
        <Button
          variant="outline"
          data-testid="controlled-save"
          onPress={() => {
            guard.clear()
            setV("")
          }}
        >
          저장
        </Button>
      </div>
    </div>
  )
}

function Moves() {
  const [moved, setMoved] = useState(0)
  return (
    <div className="demo-row">
      <AppLink href="/parts/mark" style={LINK} data-testid="to-mark">
        다른 화면
      </AppLink>
      <AppLink
        href="/parts/mark"
        target="_blank"
        style={LINK}
        data-testid="to-tab"
      >
        새 탭
      </AppLink>
      <a href="/icon.svg" download style={LINK} data-testid="to-file">
        내려받기
      </a>
      <a href="#moves" style={LINK} data-testid="to-hash">
        해시
      </a>
      <AppLink href="/parts/leave-guard" style={LINK} data-testid="to-same">
        같은 주소
      </AppLink>
      <Button
        variant="outline"
        data-testid="to-leave"
        onPress={() =>
          requestLeave(() => {
            setMoved((n) => n + 1)
            leaveTo("/parts/mark")
          })
        }
      >
        버튼으로 옮김
      </Button>
      <TestOut data-testid="moved">{moved}</TestOut>
      <Menu
        trigger={
          <Button variant="outline" data-testid="menu">
            메뉴
          </Button>
        }
        label="이동 메뉴"
        sections={[
          {
            id: "a",
            items: [
              { id: "mark", label: "다른 화면으로", href: "/parts/mark" },
            ],
          },
        ]}
      />
    </div>
  )
}

/** 입력 다이얼로그 안의 바뀐 값 — 61에 함께 등록된다 */
function InDialog() {
  const [v, setV] = useState("")
  return (
    <FormDialog
      trigger={
        <Button variant="outline" data-testid="dialog">
          입력 다이얼로그
        </Button>
      }
      title="담당자 정보"
      isDirty={v !== ""}
      onOpenChange={(open) => {
        if (!open) setV("")
      }}
      onSubmit={() => new Promise((done) => setTimeout(done, 1500))}
    >
      <DemoField label="이름" name="in-dialog" value={v} onChange={setV} />
    </FormDialog>
  )
}

export default function LeaveGuardDemo() {
  return (
    <>
      <Section id="form" title="폼 — 저장하고 머묾 · 옮김 · 안내 끄기">
        <Form id="a" />
      </Section>
      <Section id="second" title="폼 둘">
        <Form id="b" />
      </Section>
      <Section id="inner" title="안에서 조절되는 필드 · 셀렉트(formRef)">
        <Inner />
      </Section>
      <Section id="controlled" title="조절된 폼">
        <Controlled />
      </Section>
      <Section id="moves" title="떠나는 길">
        <Moves />
      </Section>
      <Section id="dialog" title="입력 다이얼로그">
        <InDialog />
      </Section>
    </>
  )
}
