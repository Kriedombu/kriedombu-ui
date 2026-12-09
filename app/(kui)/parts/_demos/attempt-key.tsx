"use client"

import { useRef, useState } from "react"
import { Button, SegmentedControl } from "kriedombu-ui"
import { useAttemptKey } from "kriedombu-ui/app"

import { DemoField } from "./_field"
import { Section } from "./_section"
import { TestOut } from "./_test-out"

type Answer = "ok" | "reject" | "offline" | "5xx"
const ANSWERS = [
  { value: "ok", label: "성공" },
  { value: "reject", label: "거절" },
  { value: "offline", label: "끊김" },
  { value: "5xx", label: "500" },
]

/** 가짜 서버 — 같은 키의 두 번째 요청은 처음 결과를 돌려준다(효과는 하나) */
function useFakeServer() {
  const seen = useRef(new Map<string, Promise<Answer>>())
  const [effects, setEffects] = useState(0)
  const send = (key: string, answer: Answer) => {
    const old = seen.current.get(key)
    if (old && answer !== "offline") return old
    const p = new Promise<Answer>((r) => setTimeout(() => r(answer), 300))
    // 끊김 · 5xx는 서버에 남지 않는다(다시 보내면 처음처럼)
    if (answer === "ok" || answer === "reject") {
      seen.current.set(key, p)
      if (answer === "ok") void p.then(() => setEffects((n) => n + 1))
    }
    return p
  }
  return { send, effects }
}

function Attempt() {
  const attempt = useAttemptKey()
  const server = useFakeServer()
  const [answer, setAnswer] = useState<Answer>("ok")
  const [keys, setKeys] = useState<string[]>([])
  const [results, setResults] = useState<string[]>([])
  const form = useRef<HTMLFormElement>(null)
  const submit = () => {
    const text = new FormData(form.current!).get("attempt-memo")
    const key = attempt.keyFor(JSON.stringify({ text }))
    setKeys((k) => [...k, key])
    void server.send(key, answer).then((r) => {
      attempt.settle(r === "ok" || r === "reject")
      setResults((l) => [...l, r])
    })
  }
  return (
    <form
      ref={form}
      className="demo-col"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <SegmentedControl
        data-testid="answer"
        aria-label="서버의 답"
        options={ANSWERS}
        value={answer}
        onChange={(v) => v && setAnswer(v as Answer)}
      />
      <DemoField label="요청 사항" name="attempt-memo" defaultValue="문 앞" />
      <div className="demo-row">
        <Button type="submit" data-testid="send">
          보내기
        </Button>
        <Button
          variant="outline"
          data-testid="send-10"
          onPress={() => {
            for (let i = 0; i < 10; i++) submit()
          }}
        >
          열 번 보내기
        </Button>
      </div>
      <p>
        키 <TestOut data-testid="keys">{keys.join(" ")}</TestOut>
      </p>
      <p>
        결과 <TestOut data-testid="results">{results.join(" ")}</TestOut> · 서버
        효과 <TestOut data-testid="effects">{server.effects}</TestOut>
      </p>
    </form>
  )
}

/** 앱이 준 키 만들기 */
function Custom() {
  const n = useRef(0)
  const attempt = useAttemptKey({ createKey: () => `app-${++n.current}` })
  const [keys, setKeys] = useState<string[]>([])
  const [text, setText] = useState("가")
  return (
    <div className="demo-row">
      <Button
        variant="outline"
        data-testid="custom-a"
        onPress={() => setText(text === "가" ? "나" : "가")}
      >
        내용 {text}
      </Button>
      <Button
        variant="outline"
        data-testid="custom-send"
        onPress={() => setKeys((k) => [...k, attempt.keyFor(text)])}
      >
        키 받기
      </Button>
      <Button
        variant="ghost"
        data-testid="custom-settle"
        onPress={() => attempt.settle(true)}
      >
        확정
      </Button>
      <TestOut data-testid="custom-keys">{keys.join(" ")}</TestOut>
    </div>
  )
}

export default function AttemptKeyDemo() {
  return (
    <>
      <Section id="attempt" title="같은 내용의 같은 시도 — 같은 키">
        <Attempt />
      </Section>
      <Section id="custom" title="앱이 키를 만듦">
        <Custom />
      </Section>
    </>
  )
}
