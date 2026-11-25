"use client"

import { useState } from "react"
import {
  Button,
  CommandResultProvider,
  CommandResultSlot,
  StatusLine,
  useCommandResult,
  useCopy,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

function Commands() {
  const show = useCommandResult()
  const copy = useCopy()
  const [tries, setTries] = useState(0)
  const [rows, setRows] = useState(["OR-1", "OR-2"])
  const [refreshed, setRefreshed] = useState(0)
  const retry = () =>
    new Promise<void>((done) => {
      setTries((n) => n + 1)
      setTimeout(() => {
        show({ kind: "success", title: "다시 처리했습니다" })
        done()
      }, 900)
    })
  return (
    <>
      <div className="demo-row">
        <Button
          variant="outline"
          data-testid="ok"
          onPress={() =>
            show({
              kind: "success",
              title: "반품을 요청했습니다",
              text: "담당자가 하루 안에 답합니다.",
            })
          }
        >
          성공
        </Button>
        <Button
          variant="outline"
          data-testid="warn"
          onPress={() =>
            show({
              kind: "success",
              title: "주문을 취소했습니다",
              warning: "메일은 보내지 못했습니다.",
            })
          }
        >
          성공 + 경고
        </Button>
        <Button
          variant="outline"
          data-testid="fail"
          onPress={() => show({ kind: "error", retry })}
        >
          실패 + 다시 시도
        </Button>
        <Button
          variant="outline"
          data-testid="stale"
          onPress={() =>
            show({
              kind: "error",
              title: "다른 사람이 먼저 바꿨습니다",
              text: "화면을 새로 열어 확인해 주십시오.",
              action: (
                <Button
                  variant="outline"
                  data-testid="refresh"
                  onPress={() => setRefreshed((n) => n + 1)}
                >
                  {copy.command.refresh}
                </Button>
              ),
            })
          }
        >
          옛 화면
        </Button>
        <Button
          variant="outline"
          data-testid="two"
          onPress={() => {
            show({ kind: "error", title: "앞의 결과" })
            show({ kind: "success", title: "뒤의 결과" })
          }}
        >
          잇따라 둘
        </Button>
        <Button
          variant="outline"
          data-testid="long"
          onPress={() =>
            show({
              kind: "error",
              title: KO60,
              text: EN60,
              warning: KO60,
              action: <span>{EN60}</span>,
            })
          }
        >
          긴 글
        </Button>
        <Button
          variant="outline"
          data-testid="empty"
          onPress={() => show(null)}
        >
          비우기
        </Button>
        <output data-testid="tries">{tries}</output>
        <output data-testid="refreshed">{refreshed}</output>
      </div>
      <ul className="demo-col">
        {rows.map((r) => (
          <li key={r} className="demo-row">
            {r}
            <Button
              variant="outline"
              size="xs"
              data-testid={`cancel-${r}`}
              aria-label={`${r} 취소`}
              onPress={() => {
                setRows((v) => v.filter((x) => x !== r))
                show(
                  { kind: "success", title: `${r} 주문을 취소했습니다` },
                  { focus: true }
                )
              }}
            >
              취소
            </Button>
          </li>
        ))}
      </ul>
    </>
  )
}

function TwoSlots() {
  const show = useCommandResult()
  return (
    <div className="demo-row">
      <Button
        variant="outline"
        data-testid="to-a"
        onPress={() =>
          show({ kind: "success", title: "위 자리의 결과" }, { slot: "slot-a" })
        }
      >
        위 자리
      </Button>
      <Button
        variant="outline"
        data-testid="to-b"
        onPress={() =>
          show(
            { kind: "error", title: "아래 자리의 결과" },
            { slot: "slot-b", focus: true }
          )
        }
      >
        아래 자리
      </Button>
    </div>
  )
}

export default function CommandResultDemo() {
  const [line, setLine] = useState("")
  return (
    <>
      <Section id="slot" title="목록 위 결과 자리">
        <CommandResultProvider>
          <CommandResultSlot data-testid="slot" />
          <p data-testid="after-slot">결과 자리 아래의 줄</p>
          <Commands />
        </CommandResultProvider>
      </Section>
      <Section id="initial" title="미리 채움">
        <CommandResultProvider
          initial={{ kind: "success", title: "미리 채운 결과" }}
        >
          <CommandResultSlot data-testid="initial" />
        </CommandResultProvider>
      </Section>
      <Section id="two" title="자리 둘">
        <CommandResultProvider>
          <CommandResultSlot id="slot-a" data-testid="slot-a" />
          <TwoSlots />
          <CommandResultSlot id="slot-b" data-testid="slot-b" />
        </CommandResultProvider>
      </Section>
      <Section id="line" title="한 줄 상태">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="line-on"
            onPress={() => setLine("순서를 저장했습니다.")}
          >
            저장
          </Button>
          <Button
            variant="outline"
            data-testid="line-long"
            onPress={() => setLine(KO60)}
          >
            긴 글
          </Button>
          <Button
            variant="outline"
            data-testid="line-off"
            onPress={() => setLine("")}
          >
            비우기
          </Button>
        </div>
        <StatusLine data-testid="line">{line}</StatusLine>
        <p data-testid="after-line">한 줄 상태 아래의 줄</p>
        <StatusLine data-testid="badge" tone="success">
          {line}
        </StatusLine>
        <p data-testid="after-badge">배지 꼴 아래의 줄</p>
      </Section>
    </>
  )
}
