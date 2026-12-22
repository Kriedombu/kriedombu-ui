"use client"

import { useRef, useState } from "react"
import {
  Button,
  CommandResultProvider,
  CommandResultSlot,
  ConfirmDialog,
  Menu,
  Scope,
  notify,
  useCommandResult,
  type DialogError,
} from "kriedombu-ui"

import { DemoField } from "./_field"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((done) => {
    const t = setTimeout(done, ms)
    signal?.addEventListener("abort", () => {
      clearTimeout(t)
      done()
    })
  })
const CHANGED = "다른 사람이 먼저 바꿨습니다"

function Basic() {
  const [n, setN] = useState(0)
  const [slow, setSlow] = useState(0)
  const [closes, setCloses] = useState(0)
  return (
    <div className="demo-row">
      <ConfirmDialog
        trigger={
          <Button variant="danger" data-testid="basic">
            주문 취소
          </Button>
        }
        title="주문을 취소하시겠습니까?"
        notes={[
          "이 작업은 되돌릴 수 없습니다.",
          "그사이 다른 사람이 먼저 할 수 있습니다.",
        ]}
        action="주문 취소"
        onConfirm={() => setN((x) => x + 1)}
        onOpenChange={(v) => {
          if (!v) setCloses((x) => x + 1)
        }}
      >
        출고 준비를 시작한 주문입니다.
      </ConfirmDialog>
      <TestOut data-testid="basic-n">{n}</TestOut>
      <TestOut data-testid="basic-closes">{closes}</TestOut>
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="slow">
            오래 걸리는 삭제
          </Button>
        }
        title="분류를 삭제하시겠습니까?"
        action="삭제"
        pendingLabel="삭제 중"
        onConfirm={async () => {
          setSlow((x) => x + 1)
          await wait(1200)
        }}
      />
      <TestOut data-testid="slow-n">{slow}</TestOut>
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="slow-end">
            오래 걸리는 삭제 — 스피너 뒤
          </Button>
        }
        title="분류를 삭제하시겠습니까?"
        action="삭제"
        pendingLabel="삭제 중"
        spinnerPlacement="end"
        onConfirm={() => wait(1200)}
      />
    </div>
  )
}

/** 확인 잠금 — 다시 맞추는 중이라 끝낼 수 없음. 확인 버튼은 포커스를 받고 이유와 함께 읽힌다 · 닫기로는 닫힘 */
function Locked() {
  const [n, setN] = useState(0)
  const [closes, setCloses] = useState(0)
  return (
    <div className="demo-row">
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="locked">
            지금 끝내기
          </Button>
        }
        title="지금 끝내시겠습니까?"
        tone="primary"
        icon="warning"
        action="지금 끝내기"
        isConfirmDisabled
        disabledReason="다시 맞추는 중이라 지금은 끝낼 수 없습니다."
        onConfirm={() => setN((x) => x + 1)}
        onOpenChange={(v) => {
          if (!v) setCloses((x) => x + 1)
        }}
      >
        남은 체크인을 모두 마감합니다.
      </ConfirmDialog>
      <TestOut data-testid="locked-n">{n}</TestOut>
      <TestOut data-testid="locked-closes">{closes}</TestOut>
    </div>
  )
}

function Errors() {
  const [error, setError] = useState<DialogError | null>(null)
  const [tries, setTries] = useState(0)
  const [field, setField] = useState<string>()
  return (
    <div className="demo-row">
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="reject">
            변경 내용 저장
          </Button>
        }
        title="이 내용으로 저장하시겠습니까?"
        icon={null}
        tone="primary"
        action="저장"
        pendingLabel="저장 중"
        error={error}
        onOpenChange={(v) => {
          if (v) setError(null)
        }}
        onConfirm={async () => {
          setTries((x) => x + 1)
          await wait(400)
          setError({
            title: CHANGED,
            detail: "새로고침한 뒤 다시 시도해 주십시오.",
            action: (
              <Button variant="outline" size="sm" data-testid="reload">
                새로고침
              </Button>
            ),
          })
          throw new Error("CONFLICT")
        }}
      >
        가격 12,000원 → 14,500원
      </ConfirmDialog>
      <TestOut data-testid="reject-n">{tries}</TestOut>
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="silent">
            이유 없이 실패
          </Button>
        }
        title="삭제하시겠습니까?"
        action="삭제"
        onConfirm={async () => {
          await wait(200)
          throw new Error("DOWN")
        }}
      />
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="with-field">
            필드의 오류
          </Button>
        }
        title="주문을 내려받으시겠습니까?"
        icon="info"
        tone="primary"
        action="다운로드"
        onConfirm={() => {
          setField("비밀번호를 입력해 주십시오.")
          throw new Error("VALIDATION")
        }}
      >
        <DemoField
          label="비밀번호"
          name="pw"
          error={field}
          onChange={() => setField(undefined)}
        />
      </ConfirmDialog>
    </div>
  )
}

function Abort() {
  const [note, setNote] = useState<string | null>(null)
  const [aborted, setAborted] = useState(0)
  const [signal, setSignal] = useState("")
  const [ms, setMs] = useState(4000)
  return (
    <div className="demo-row">
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="abort">
            주문 내려받기
          </Button>
        }
        title="지금 조건의 주문을 내려받으시겠습니까?"
        icon="info"
        tone="primary"
        action="다운로드"
        pendingLabel="만드는 중"
        busyNote={note}
        onAbort={() => setAborted((x) => x + 1)}
        onConfirm={async (s) => {
          setNote("주문 CSV를 만드는 중입니다.")
          const t = setTimeout(() => setNote("2단계 중 2단계"), 300)
          await wait(ms, s)
          clearTimeout(t)
          setSignal(s.aborted ? "aborted" : "done")
          // 서버가 중단을 알아차리는 동안
          if (s.aborted) await wait(500)
        }}
      >
        최대 10,000건까지 내려받습니다.
      </ConfirmDialog>
      <TestOut data-testid="aborted">{aborted}</TestOut>
      <TestOut data-testid="signal">{signal}</TestOut>
      <Button
        variant="ghost"
        data-testid="abort-fast"
        onPress={() => setMs(300)}
      >
        짧게
      </Button>
    </div>
  )
}

function Typed() {
  const [n, setN] = useState(0)
  return (
    <div className="demo-row">
      <ConfirmDialog
        trigger={
          <Button variant="danger" data-testid="typed">
            거래처 삭제
          </Button>
        }
        title="거래처를 삭제하시겠습니까?"
        confirmText="강남점"
        action="삭제"
        pendingLabel="삭제 중"
        onConfirm={async () => {
          setN((x) => x + 1)
          await wait(600)
        }}
      >
        주문과 견적도 함께 사라집니다.
      </ConfirmDialog>
      <TestOut data-testid="typed-n">{n}</TestOut>
    </div>
  )
}

function Outside() {
  const [isOpen, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [menu, setMenu] = useState(false)
  const [picked, setPicked] = useState(0)
  return (
    <div className="demo-row">
      <Button
        variant="outline"
        data-testid="outside"
        onPress={() => setOpen(true)}
      >
        바깥에서 열기
      </Button>
      <ConfirmDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        title="바깥에서 연 다이얼로그"
        action="확인"
        tone="primary"
        icon="success"
        onConfirm={() => {
          notify.success("저장했습니다.", { timeout: 0 })
        }}
      />
      <Button
        variant="outline"
        data-testid="mounted"
        onPress={() => setMounted(true)}
      >
        열 때만 그리는 다이얼로그
      </Button>
      {mounted && (
        <ConfirmDialog
          isOpen
          onOpenChange={(v) => {
            if (!v) setMounted(false)
          }}
          title="열 때만 그린 다이얼로그"
          action="확인"
          onConfirm={() => {}}
        />
      )}
      <Menu
        trigger={
          <Button variant="outline" data-testid="menu">
            행 메뉴
          </Button>
        }
        label="『택배박스』 행 메뉴"
        sections={[
          {
            id: "a",
            items: [
              { id: "edit", label: "수정" },
              { id: "del", label: "삭제", tone: "danger" },
            ],
          },
        ]}
        onAction={(id) => {
          setPicked((x) => x + 1)
          if (id === "del") setMenu(true)
        }}
      />
      <TestOut data-testid="picked">{picked}</TestOut>
      <ConfirmDialog
        isOpen={menu}
        onOpenChange={setMenu}
        title="메뉴에서 연 다이얼로그"
        action="삭제"
        onConfirm={() => {}}
      />
    </div>
  )
}

function Rows({ id, hasReturn }: { id: string; hasReturn: boolean }) {
  const [rows, setRows] = useState(["가", "나", "다"])
  const next = useRef<HTMLElement | null>(null)
  return (
    <div className="demo-col" data-testid={id}>
      {rows.map((r, i) => (
        <div key={r} className="demo-row">
          <span>{r} 품목</span>
          <ConfirmDialog
            trigger={
              <Button variant="outline" size="sm" data-testid={`${id}-${r}`}>
                {r} 삭제
              </Button>
            }
            title={`${r} 품목을 삭제하시겠습니까?`}
            action="삭제"
            returnFocus={hasReturn ? next : undefined}
            onConfirm={() => {
              next.current = document.querySelector<HTMLElement>(
                `[data-testid="${id}-${rows[i + 1] ?? rows[i - 1]}"]`
              )
              // 목록은 다이얼로그가 닫힌 뒤 다시 그려진다(서버 새로고침)
              setTimeout(
                () => setRows((x) => x.filter((y) => y !== r)),
                hasReturn ? 500 : 0
              )
            }}
          />
        </div>
      ))}
    </div>
  )
}

function Result() {
  const show = useCommandResult()
  return (
    <div className="demo-col">
      <CommandResultSlot />
      <div className="demo-row">
        <ConfirmDialog
          trigger={
            <Button variant="outline" data-testid="to-slot">
              입금 확인
            </Button>
          }
          title="입금을 확인하시겠습니까?"
          action="입금 확인"
          tone="primary"
          icon="warning"
          onConfirm={() =>
            show(
              { kind: "success", title: "입금을 확인했습니다" },
              { focus: true }
            )
          }
        />
      </div>
    </div>
  )
}

/** 처리 중을 앱이 정하는 패턴 */
function Controlled() {
  const [isPending, setPending] = useState(false)
  const [error, setError] = useState<DialogError | null>(null)
  const [n, setN] = useState(0)
  return (
    <div className="demo-row">
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="pending-app">
            앱이 처리 중
          </Button>
        }
        title="승인하시겠습니까?"
        tone="primary"
        action="승인"
        isPending={isPending}
        error={error}
        onConfirm={() => {
          const k = n + 1
          setN(k)
          setError(null)
          setPending(true)
          setTimeout(() => {
            if (k === 1) setError({ title: "처음은 거절합니다" })
            setPending(false)
          }, 500)
        }}
      />
      <TestOut data-testid="pending-n">{n}</TestOut>
    </div>
  )
}

export default function ConfirmDialogDemo() {
  return (
    <>
      <Section id="basic" title="확인 · 처리 중">
        <Basic />
      </Section>
      <Section id="errors" title="거절 이유 · 이유 없는 실패 · 필드의 오류">
        <Errors />
      </Section>
      <Section id="abort" title="진행 글 · 중단">
        <Abort />
      </Section>
      <Section id="typed" title="이름을 쳐야 하는 삭제">
        <Typed />
      </Section>
      <Section id="looks" title="primary 버튼 색 · 헤더 아이콘 · 막힘">
        <div className="demo-row">
          {(["danger", "warning", "success", "info", null] as const).map(
            (icon) => (
              <ConfirmDialog
                key={String(icon)}
                trigger={
                  <Button variant="outline" data-testid={`icon-${icon}`}>
                    그림 {String(icon)}
                  </Button>
                }
                title="저장하시겠습니까?"
                icon={icon}
                tone="primary"
                action="저장"
                onConfirm={() => {}}
              >
                입력한 내용으로 저장합니다.
              </ConfirmDialog>
            )
          )}
          <ConfirmDialog
            trigger={
              <Button variant="outline" data-testid="blocked">
                막힌 확인
              </Button>
            }
            title="아직 보낼 수 없습니다"
            action="보내기"
            isConfirmDisabled
            onConfirm={() => {}}
          />
        </div>
      </Section>
      <Section
        id="locked"
        title="확인 잠금 — 이유 글"
        note="확인 버튼은 흐린 채 포커스를 받고 이유와 함께 읽힙니다. 누름 · Enter 모두 확인하지 않음 · 닫기로 닫힘"
      >
        <Locked />
      </Section>
      <Section
        id="outside"
        title="바깥에서 연 다이얼로그 · 메뉴에서 연 다이얼로그"
      >
        <Outside />
      </Section>
      <Section id="rows" title="연 버튼이 사라지는 때">
        <Rows id="with" hasReturn />
        <Rows id="without" hasReturn={false} />
      </Section>
      <Section id="result" title="결과 슬롯으로 포커스">
        <CommandResultProvider>
          <Result />
        </CommandResultProvider>
      </Section>
      <Section id="controlled" title="처리 중을 앱이 정함">
        <Controlled />
      </Section>
      <Section id="long" title="긴 글 · 많은 줄">
        <div className="demo-row">
          <ConfirmDialog
            trigger={
              <Button variant="outline" data-testid="long">
                긴 글
              </Button>
            }
            title={`${KO60} ${EN60}`}
            notes={[KO60, EN60]}
            action="입금 확인하고 거래처에 알리기"
            onConfirm={() => {}}
          >
            {`${KO60} ${EN60}`}
          </ConfirmDialog>
          <ConfirmDialog
            trigger={
              <Button variant="outline" data-testid="many">
                줄 100
              </Button>
            }
            title="100줄을 확인하시겠습니까?"
            notes={Array.from({ length: 100 }, (_, i) => `줄 ${i + 1}`)}
            action="확인"
            onConfirm={() => {}}
          />
        </div>
      </Section>
      <Section
        id="scope"
        title="roomy · 둥글게 · 다크 스코프에서 연 다이얼로그"
      >
        <Scope density="roomy" radius="up" mode="dark">
          <ConfirmDialog
            trigger={
              <Button variant="outline" data-testid="scoped">
                스코프에서 열기
              </Button>
            }
            title="스코프의 값을 물려받습니다"
            action="확인"
            onConfirm={() => {}}
          >
            밀도 · radius · 모드
          </ConfirmDialog>
        </Scope>
      </Section>
    </>
  )
}
