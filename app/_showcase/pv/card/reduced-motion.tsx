"use client"
import { CodeBlock } from "kriedombu-ui"

// 화면에 그리는 것이 없는 동작 — 부르는 곳과 하는 일을 코드로 보인다
const CODE = `// 기기의 「동작 줄이기」 설정
const reduce = useReducedMotion()

// 경로가 바뀌면 맨 위에서 시작 — 셸에 한 번
<ScrollTop />`

export default function Preview() {
  return <CodeBlock lang="tsx">{CODE}</CodeBlock>
}
