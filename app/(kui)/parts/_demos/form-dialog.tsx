"use client"

import { useState } from "react"
import {
  Alert,
  Button,
  Checkbox,
  FormDialog,
  Panel,
  Photo,
  Scope,
  Select,
  notify,
  type DialogError,
  type SpinnerPlacement,
} from "kriedombu-ui"

import { DemoField } from "./_field"
import { SCREEN } from "./_photos"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
const BASE = { name: "김민지", memo: "", mail: false, kind: "box" }
type Values = typeof BASE

/** 담당자 수정 — 필드 검사 · 거절 · 처리 중 · 성공 */
function Person({
  id,
  mode,
  ms = 0,
  spinner,
}: {
  id: string
  mode?: "reject" | "down" | "danger" | "slow"
  ms?: number
  /** 「저장 중」 옆 스피너 위치(W2 D2 1) */
  spinner?: SpinnerPlacement
}) {
  const [saved, setSaved] = useState<Values>(BASE)
  const [v, setV] = useState<Values>(BASE)
  const [bad, setBad] = useState<{ name?: string; memo?: string }>({})
  const [error, setError] = useState<DialogError | null>(null)
  const [n, setN] = useState(0)
  const isDirty = (Object.keys(v) as (keyof Values)[]).some(
    (k) => v[k] !== saved[k]
  )
  return (
    <div className="demo-row">
      <FormDialog
        trigger={
          <Button variant="outline" data-testid={id}>
            {mode === "danger"
              ? "거래 정지"
              : `담당자 수정 ${mode ?? ""}${spinner ? ` — 스피너 ${spinner}` : ""}`}
          </Button>
        }
        title={mode === "danger" ? "거래를 정지합니다" : "담당자 정보"}
        tone={mode === "danger" ? "danger" : "primary"}
        submitLabel={mode === "danger" ? "정지" : undefined}
        spinnerPlacement={spinner}
        isDirty={isDirty}
        error={error}
        data-testid={`${id}-dialog`}
        onOpenChange={(open) => {
          if (open) return
          setV(saved)
          setBad({})
          setError(null)
        }}
        onSubmit={async () => {
          setError(null)
          const e = {
            name: v.name.trim() ? undefined : "이름을 입력해 주십시오.",
            memo: v.memo === "x" ? "메모는 두 글자부터 입력합니다." : undefined,
          }
          setBad(e)
          if (e.name || e.memo) throw new Error("VALIDATION")
          setN((x) => x + 1)
          if (ms) await wait(ms)
          if (mode === "reject") {
            setError({
              title: "거래처에서 먼저 바꿨습니다",
              detail: "새로고침한 뒤 다시 시도해 주십시오.",
            })
            throw new Error("CONFLICT")
          }
          if (mode === "down") throw new Error("DOWN")
          setSaved(v)
          notify.success("저장했습니다.")
        }}
      >
        <DemoField
          label="이름"
          name={`${id}-name`}
          value={v.name}
          error={bad.name}
          onChange={(name) => setV({ ...v, name })}
        />
        <DemoField
          label="메모"
          name={`${id}-memo`}
          multiline
          value={v.memo}
          error={bad.memo}
          onChange={(memo) => setV({ ...v, memo })}
        />
        <Select
          label="분류"
          options={[
            { value: "box", label: "박스" },
            { value: "tape", label: "테이프" },
          ]}
          value={v.kind}
          onChange={(kind) => setV({ ...v, kind: kind ?? "box" })}
        />
        <Checkbox isSelected={v.mail} onChange={(mail) => setV({ ...v, mail })}>
          메일 받기
        </Checkbox>
      </FormDialog>
      <TestOut data-testid={`${id}-n`}>{n}</TestOut>
      <TestOut data-testid={`${id}-saved`}>{saved.name}</TestOut>
    </div>
  )
}

function Outside() {
  const [isOpen, setOpen] = useState(false)
  return (
    <div className="demo-row">
      <Button
        variant="outline"
        data-testid="outside"
        onPress={() => setOpen(true)}
      >
        바깥에서 열기
      </Button>
      <FormDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        title="바깥에서 연 입력 다이얼로그"
        onSubmit={() => {}}
      >
        <DemoField label="이름" name="outside-name" />
      </FormDialog>
    </div>
  )
}

/** 보내기 잠금 — 권한이 없어 저장할 수 없음. 저장 버튼은 포커스를 받고 이유와 함께 읽힌다 */
function Blocked() {
  const [n, setN] = useState(0)
  return (
    <div className="demo-row">
      <FormDialog
        trigger={
          <Button variant="outline" data-testid="blocked">
            권한 없는 수정
          </Button>
        }
        title="담당자 권한"
        closeLabel="권한 창 닫기"
        isSubmitDisabled
        disabledReason="관리자만 담당자를 바꿀 수 있습니다."
        onSubmit={() => setN((x) => x + 1)}
      >
        <DemoField label="이름" name="blocked-name" />
      </FormDialog>
      <FormDialog
        trigger={
          <Button variant="outline" data-testid="blocked-plain">
            이유 없는 잠금
          </Button>
        }
        title="담당자 메모"
        isSubmitDisabled
        onSubmit={() => setN((x) => x + 1)}
      >
        <DemoField label="메모" name="blocked-plain-memo" />
      </FormDialog>
      <TestOut data-testid="blocked-n">{n}</TestOut>
    </div>
  )
}

export default function FormDialogDemo() {
  return (
    <>
      <Section id="form" title="입력 다이얼로그 — 성공 · 처리 중">
        <Person id="form" />
        <Person id="slow" mode="slow" ms={1200} />
        <Person id="slow-end" mode="slow" ms={1200} spinner="end" />
      </Section>
      <Section id="failed" title="거절 · 이유 없는 실패">
        <Person id="reject" mode="reject" ms={300} />
        <Person id="down" mode="down" ms={300} />
      </Section>
      <Section id="danger" title="되돌릴 수 없는 입력">
        <Person id="danger" mode="danger" />
      </Section>
      <Section
        id="described"
        title="설명이 있는 다이얼로그"
        note="제목 아래 한 줄 · 다이얼로그의 설명으로 읽힘. × 이름은 「제목 닫기」"
      >
        <div className="demo-row">
          <FormDialog
            trigger={
              <Button variant="outline" data-testid="described">
                예약 변경
              </Button>
            }
            title="예약"
            description="예약은 방문 하루 전까지 바꿀 수 있습니다."
            onSubmit={() => {}}
          >
            <DemoField label="방문 날짜" name="described-date" />
          </FormDialog>
        </div>
      </Section>
      <Section
        id="blocked"
        title="보내기 잠금 — 이유 글"
        note="저장 버튼은 흐린 채 포커스를 받고 이유와 함께 읽힙니다. 누름 · Enter 모두 보내지 않음"
      >
        <Blocked />
      </Section>
      <Section id="outside" title="바깥에서 연 다이얼로그">
        <Outside />
      </Section>
      <Section id="info" title="안내 다이얼로그">
        <div className="demo-row">
          <FormDialog
            kind="info"
            trigger={
              <Button variant="outline" data-testid="info">
                배송비 기준 보기
              </Button>
            }
            title="배송비 기준"
            data-testid="info-dialog"
          >
            30만 원이 넘으면 배송비가 없습니다. 도서 산간은 따로 안내합니다.
          </FormDialog>
          <FormDialog
            kind="info"
            trigger={
              <Button variant="outline" data-testid="info-footer">
                아래 버튼이 있는 안내
              </Button>
            }
            title="이용 안내"
            footer={<Button slot="close">확인</Button>}
          >
            내용을 읽어 주십시오.
          </FormDialog>
        </div>
      </Section>
      <Section
        id="wide"
        title="넓은 안내 다이얼로그 — size wide 800"
        note="그림 · 움직이는 예시(800×500)를 보이는 안내. 좁은 화면은 다른 크기처럼 화면 안"
      >
        <div className="demo-row">
          <FormDialog
            kind="info"
            size="wide"
            trigger={
              <Button variant="outline" data-testid="wide">
                화면 예시 보기
              </Button>
            }
            title="목록 화면 둘러보기"
            data-testid="wide-dialog"
          >
            <Photo
              data-testid="wide-shot"
              src={SCREEN}
              alt="목록 화면 — 왼쪽 메뉴 · 오른쪽 목록 셋 · 아래 단추"
              ratio="16:10"
              fit="contain"
            />
          </FormDialog>
        </div>
      </Section>
      <Section
        id="inner"
        title="다이얼로그 안의 패널 · 얼럿"
        note="패널은 선 · 바탕을 떼어 다이얼로그의 한 구역이 됩니다. 얼럿은 상태 색 바탕을 그대로 둡니다"
      >
        <FormDialog
          kind="info"
          trigger={
            <Button variant="outline" data-testid="inner">
              패널이 든 다이얼로그
            </Button>
          }
          title="주문 요약"
          data-testid="inner-dialog"
        >
          <Alert
            data-testid="inner-alert"
            tone="warning"
            title="재고가 3개 남았습니다"
          />
          <Panel data-testid="inner-panel" title="배송지">
            서울시 중구 세종대로 110
          </Panel>
        </FormDialog>
      </Section>
      <Section id="long" title="긴 글 · 많은 필드">
        <div className="demo-row">
          <FormDialog
            trigger={
              <Button variant="outline" data-testid="long">
                칸 30
              </Button>
            }
            title={`${KO60} ${EN60}`}
            footer={<span data-testid="extra">칸 30</span>}
            onSubmit={() => {}}
          >
            {Array.from({ length: 30 }, (_, i) => (
              <DemoField
                key={i}
                label={`${i + 1} ${KO60}`}
                name={`long-${i}`}
                error={i === 1 ? `${KO60} ${EN60}` : undefined}
              />
            ))}
          </FormDialog>
        </div>
      </Section>
      <Section id="scope" title="roomy 스코프에서 연 다이얼로그">
        <Scope density="roomy" radius="up">
          <FormDialog
            trigger={
              <Button variant="outline" data-testid="scoped">
                스코프에서 열기
              </Button>
            }
            title="스코프의 값을 물려받습니다"
            onSubmit={() => {}}
          >
            <DemoField label="이름" name="scoped-name" />
          </FormDialog>
        </Scope>
      </Section>
      {/* 다이얼로그가 길어도 화면이 스크롤되는지 보는 위치 */}
      <div style={{ height: 900 }} />
    </>
  )
}
