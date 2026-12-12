"use client"

import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import {
  BottomSheet,
  Button,
  ConfirmDialog,
  Drawer,
  FormDialog,
  Menu,
  afterMenusClose,
  notify,
  refocusAfterOverlay,
} from "kriedombu-ui"

import { DemoField } from "./_field"
import { Section } from "./_section"
import { TestOut } from "./_test-out"

/** 프레임을 센다 — 호출한 뒤 몇 프레임 만에 일이 일어났는지 */
function frameClock() {
  let n = 0
  let on = true
  requestAnimationFrame(function tick() {
    n++
    if (on) requestAnimationFrame(tick)
  })
  return {
    now: () => n,
    stop: () => {
      on = false
    },
  }
}
const wait = (frames: number) =>
  new Promise<void>((r) => {
    let k = 0
    requestAnimationFrame(function tick() {
      if (++k >= frames) r()
      else requestAnimationFrame(tick)
    })
  })

function FiveKinds() {
  return (
    <div className="demo-row">
      <ConfirmDialog
        trigger={
          <Button variant="danger" data-testid="confirm">
            주문 취소
          </Button>
        }
        title="주문을 취소하시겠습니까?"
        action="주문 취소"
        onConfirm={() => {}}
      />
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="notice">
            안내 보기
          </Button>
        }
        title="오늘 주문은 내일 출고합니다"
        icon="info"
        tone="primary"
        action="확인"
        onConfirm={() => {}}
      />
      <FormDialog
        trigger={
          <Button variant="outline" data-testid="form">
            담당자 수정
          </Button>
        }
        title="담당자 정보"
        onSubmit={() => {}}
      >
        <DemoField label="이름" name="refocus-name" />
      </FormDialog>
      <Drawer
        trigger={
          <Button variant="outline" data-testid="drawer">
            필터 드로어
          </Button>
        }
        placement="right"
        title="필터"
      >
        <p>드로어 안</p>
      </Drawer>
      <BottomSheet
        trigger={
          <Button variant="outline" data-testid="sheet">
            필터 시트
          </Button>
        }
        title="필터"
      >
        <p>시트 안</p>
      </BottomSheet>
      <ConfirmDialog
        trigger={
          <Button variant="outline" data-testid="toast-confirm">
            저장하고 알림
          </Button>
        }
        title="저장하시겠습니까?"
        tone="primary"
        action="저장"
        onConfirm={() => {
          notify.success("저장했습니다")
        }}
      />
    </div>
  )
}

/** 연 버튼이 삭제와 함께 사라짐 — 포커스는 본문(#main) */
function Vanish() {
  const [open, setOpen] = useState(false)
  const [gone, setGone] = useState(false)
  return (
    <div className="demo-row">
      {gone ? (
        <p data-testid="vanished">삭제했습니다</p>
      ) : (
        <Button
          variant="danger"
          data-testid="vanish"
          onPress={() => setOpen(true)}
        >
          분류 삭제
        </Button>
      )}
      <Button variant="ghost" onPress={() => setGone(false)}>
        다시 놓기
      </Button>
      <ConfirmDialog
        isOpen={open}
        onOpenChange={setOpen}
        title="분류를 삭제하시겠습니까?"
        action="삭제"
        onConfirm={() => setGone(true)}
      />
    </div>
  )
}

/** 행 메뉴에서 다이얼로그 — 메뉴가 다 닫힌 뒤에 연다 */
function FromMenu() {
  const [open, setOpen] = useState(false)
  return (
    <div className="demo-row">
      <Menu
        trigger={
          <Button variant="outline" data-testid="row-menu">
            『택배박스』 행 메뉴
          </Button>
        }
        label="『택배박스』 행 메뉴"
        sections={[
          {
            id: "row",
            items: [
              { id: "edit", label: "수정" },
              { id: "del", label: "삭제", tone: "danger" },
            ],
          },
        ]}
        onAction={(key) => {
          if (key === "del") setOpen(true)
        }}
      />
      <ConfirmDialog
        isOpen={open}
        onOpenChange={setOpen}
        title="택배박스를 삭제하시겠습니까?"
        action="삭제"
        onConfirm={() => {}}
      />
    </div>
  )
}

/** 함수를 바로 호출 — 가짜 다이얼로그 · 가짜 메뉴로 기다림을 측정한다 */
function Direct() {
  const [fake, setFake] = useState<"" | "wait" | "stuck">("")
  const [menu, setMenu] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const fakeRef = useRef<HTMLDivElement>(null)
  const decoy = useRef<HTMLInputElement>(null)
  const waitBtn = useRef<HTMLButtonElement>(null)
  const stuckBtn = useRef<HTMLButtonElement>(null)
  const movedBtn = useRef<HTMLButtonElement>(null)
  const elsewhere = useRef<HTMLButtonElement>(null)
  const say = (s: string) => setLog((l) => [...l, s])

  const openFake = (kind: "wait" | "stuck") => {
    flushSync(() => setFake(kind))
    decoy.current?.focus()
  }
  return (
    <div className="demo-col">
      <div className="demo-row">
        <Button
          variant="outline"
          data-testid="direct-gone"
          onPress={() => refocusAfterOverlay(null)}
        >
          연 위치 없이 되돌림
        </Button>
        <Button
          variant="outline"
          data-testid="direct-wait"
          ref={waitBtn}
          onPress={async () => {
            openFake("wait")
            const clock = frameClock()
            const btn = waitBtn.current
            btn?.addEventListener(
              "focus",
              () => {
                const open = fakeRef.current?.isConnected ? "early" : "after"
                say(`wait:${clock.now()}:${open}`)
                clock.stop()
              },
              { once: true }
            )
            refocusAfterOverlay(btn, fakeRef.current)
            await wait(10)
            setFake("")
          }}
        >
          이 다이얼로그만 기다림
        </Button>
        <Button
          variant="outline"
          data-testid="direct-stuck"
          ref={stuckBtn}
          onPress={() => {
            openFake("stuck")
            const clock = frameClock()
            const btn = stuckBtn.current
            btn?.addEventListener(
              "focus",
              () => {
                say(`stuck:${clock.now()}`)
                clock.stop()
                setFake("")
              },
              { once: true }
            )
            refocusAfterOverlay(btn)
          }}
        >
          안 닫히는 다이얼로그 — 60프레임
        </Button>
        <Button
          variant="outline"
          data-testid="direct-moved"
          ref={movedBtn}
          onPress={async () => {
            openFake("wait")
            const btn = movedBtn.current
            let arrived = 0
            const count = () => arrived++
            btn?.addEventListener("focus", count)
            // 사람이 돌아온 바로 그 뒤(다음 프레임 앞)에 다른 위치로 옮긴다
            btn?.addEventListener(
              "focus",
              () => queueMicrotask(() => elsewhere.current?.focus()),
              { once: true }
            )
            refocusAfterOverlay(btn, fakeRef.current)
            await wait(3)
            setFake("")
            await wait(60)
            btn?.removeEventListener("focus", count)
            const at = document.activeElement?.getAttribute("data-testid")
            say(`moved:${arrived}:${at}`)
          }}
        >
          돌아온 뒤 옮김 — 빼앗지 않음
        </Button>
        <Button variant="ghost" data-testid="direct-elsewhere" ref={elsewhere}>
          옮겨 갈 위치
        </Button>
      </div>
      <div className="demo-row">
        <Button
          variant="outline"
          data-testid="menus-wait"
          onPress={async () => {
            flushSync(() => setMenu(true))
            const clock = frameClock()
            afterMenusClose(() => {
              say(`menus:${clock.now()}`)
              clock.stop()
            })
            await wait(5)
            setMenu(false)
          }}
        >
          메뉴가 닫힌 뒤
        </Button>
        <Button
          variant="outline"
          data-testid="menus-cap"
          onPress={() => {
            flushSync(() => setMenu(true))
            const clock = frameClock()
            afterMenusClose(() => {
              say(`cap:${clock.now()}`)
              clock.stop()
              setMenu(false)
            })
          }}
        >
          안 닫히는 메뉴 — 20프레임
        </Button>
        <Button
          variant="outline"
          data-testid="menus-cancel"
          onPress={async () => {
            flushSync(() => setMenu(true))
            const cancel = afterMenusClose(() => say("cancel:called"))
            cancel()
            await wait(3)
            setMenu(false)
            await wait(30)
            say("cancel:done")
          }}
        >
          취소한 예약
        </Button>
      </div>
      <TestOut data-testid="direct-log">{log.join(" ")}</TestOut>
      {fake && (
        <div
          ref={fakeRef}
          data-slot={fake === "wait" ? "drawer" : "bottom-sheet"}
          data-testid="fake"
          role="dialog"
          aria-label="가짜 다이얼로그"
        >
          <input
            ref={decoy}
            aria-label="가짜 다이얼로그의 필드"
            data-testid="decoy"
            className="max-w-full min-w-0"
          />
        </div>
      )}
      {menu && (
        <div role="menu" aria-label="가짜 메뉴" data-testid="fake-menu">
          <div role="menuitem" tabIndex={-1}>
            항목
          </div>
        </div>
      )}
    </div>
  )
}

export default function RefocusDemo() {
  return (
    <>
      <Section id="five" title="다이얼로그 다섯 종류 — 닫히면 연 버튼으로">
        <FiveKinds />
      </Section>
      <Section id="vanish" title="연 버튼이 사라짐">
        <Vanish />
      </Section>
      <Section id="menu" title="메뉴에서 다이얼로그">
        <FromMenu />
      </Section>
      <Section id="direct" title="함수를 바로 호출">
        <Direct />
      </Section>
    </>
  )
}
