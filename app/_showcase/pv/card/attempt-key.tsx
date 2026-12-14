"use client"
import { CodeBlock } from "kriedombu-ui"

// 화면에 그리는 것이 없는 동작 — 부르는 곳과 하는 일을 코드로 보인다
const CODE = `const attempt = useAttemptKey()
// 같은 내용의 다시 시도는 같은 키
const key = attempt.keyFor(text)
await send(body, key)
attempt.settle(true) // 확정 — 다음은 새 키`

export default function Preview() {
  return <CodeBlock lang="tsx">{CODE}</CodeBlock>
}
